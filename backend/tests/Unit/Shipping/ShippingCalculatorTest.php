<?php

declare(strict_types=1);

namespace Tests\Unit\Shipping;

use Izumi\Backend\app\Services\Shipping\ShippingCalculator;
use PHPUnit\Framework\TestCase;

final class ShippingCalculatorTest extends TestCase
{
    private ShippingCalculator $calculator;

    protected function setUp(): void
    {
        $this->calculator = new ShippingCalculator(freeShippingThreshold: 199.0);
    }

    public function testNormalizeCepRemovesNonDigits(): void
    {
        $this->assertSame('01310100', $this->calculator->normalizeCep('01310-100'));
        $this->assertSame('01310100', $this->calculator->normalizeCep('01310 100'));
        $this->assertSame('01310100', $this->calculator->normalizeCep('01310100'));
    }

    public function testNormalizeCepRejectsInvalidLength(): void
    {
        $this->assertNull($this->calculator->normalizeCep('0131010'));
        $this->assertNull($this->calculator->normalizeCep(''));
        $this->assertNull($this->calculator->normalizeCep('abc'));
    }

    public function testQuoteReturnsThreeOptions(): void
    {
        $quote = $this->calculator->quote('01310100', [['quantity' => 1]], 89.90);

        $this->assertSame('01310100', $quote['cep']);
        $this->assertSame(89.90, $quote['subtotal']);
        $this->assertSame(0.35, $quote['weight_kg']);
        $this->assertFalse($quote['free_shipping_applied']);
        $this->assertCount(3, $quote['options']);
        $this->assertSame(['retirada', 'pac', 'expresso'], array_column($quote['options'], 'id'));
    }

    public function testPickupIsAlwaysFree(): void
    {
        $quote = $this->calculator->quote('69900000', [['quantity' => 5]], 50.0);

        $pickup = $quote['options'][0];
        $this->assertSame('retirada', $pickup['id']);
        $this->assertSame(0.0, $pickup['price']);
        $this->assertTrue($pickup['free']);
    }

    public function testFreeShippingAboveThreshold(): void
    {
        $quote = $this->calculator->quote('01310100', [['quantity' => 2]], 249.90);

        $this->assertTrue($quote['free_shipping_applied']);

        $economy = $quote['options'][1];
        $this->assertSame('pac', $economy['id']);
        $this->assertSame(0.0, $economy['price']);
        $this->assertTrue($economy['free']);

        $express = $quote['options'][2];
        $this->assertGreaterThan(0.0, $express['price']);
        $this->assertFalse($express['free']);
    }

    public function testPriceGrowsWithDistanceAndWeight(): void
    {
        $near = $this->calculator->quote('01310100', [['quantity' => 1]], 100.0);
        $far = $this->calculator->quote('69900000', [['quantity' => 1]], 100.0);

        $this->assertLessThan(
            $far['options'][1]['price'],
            $near['options'][1]['price'],
        );

        $light = $this->calculator->quote('01310100', [['quantity' => 1]], 100.0);
        $heavy = $this->calculator->quote('01310100', [['quantity' => 6]], 100.0);

        $this->assertLessThan(
            $heavy['options'][1]['price'],
            $light['options'][1]['price'],
        );
    }

    public function testPriceOptionReturnsTheSelectedMethod(): void
    {
        $option = $this->calculator->priceOption('01310100', 'expresso', [['quantity' => 1]], 100.0);

        $this->assertNotNull($option);
        $this->assertSame('expresso', $option['id']);
        $this->assertGreaterThan(0.0, $option['price']);
    }

    public function testPriceOptionReturnsNullForUnknownMethod(): void
    {
        $this->assertNull(
            $this->calculator->priceOption('01310100', 'drone', [['quantity' => 1]], 100.0),
        );
    }
}
