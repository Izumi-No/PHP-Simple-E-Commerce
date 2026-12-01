<?php
declare(strict_types=1);
namespace Tests\Unit\CollectableVariants;

use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;
use PHPUnit\Framework\TestCase;

class CollectableVariantModelTest extends TestCase
{
    private ?CollectableVariant $variant;

    public function setUp(): void
    {
        $variant = CollectableVariant::create([
            'collectable_id' => '550e8400-e29b-41d4-a716-446655440000',
            'name' => 'PSA 10 Gem Mint',
            'condition' => 'Mint',
            'edition' => '1st Edition',
            'grading' => 'PSA 10',
            'price_override' => 5000.00,
            'quantity' => 1,
            'image_url' => 'https://example.com/variant.jpg',
        ]);
        if ($variant instanceof CollectableVariant) {
            $this->variant = $variant;
        } else {
            $this->fail('Failed to create variant in setUp');
        }
    }

    public function testVariantCreation(): void
    {
        $this->assertInstanceOf(CollectableVariant::class, $this->variant);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440000', $this->variant->collectable_id);
        $this->assertEquals('PSA 10 Gem Mint', $this->variant->name);
        $this->assertEquals('Mint', $this->variant->condition);
        $this->assertEquals('1st Edition', $this->variant->edition);
        $this->assertEquals('PSA 10', $this->variant->grading);
        $this->assertEquals(5000.00, $this->variant->price_override);
        $this->assertEquals(1, $this->variant->quantity);
        $this->assertEquals('https://example.com/variant.jpg', $this->variant->image_url);
    }

    public function testVariantCreationWithInvalidData(): void
    {
        $variant = CollectableVariant::create([
            'collectable_id' => '',
            'name' => '',
            'condition' => 'Invalid',
            'price_override' => -100,
            'quantity' => -5,
            'image_url' => 'invalid-url',
        ]);

        $this->assertIsArray($variant);
        $this->assertContainsOnlyInstancesOf(\Izumi\Backend\app\Shared\Errors\Error::class, $variant);
    }

    public function testVariantReconstruction(): void
    {
        $reconstructed = CollectableVariant::fromArray([
            'id' => $this->variant->id,
            'collectable_id' => $this->variant->collectable_id,
            'name' => $this->variant->name,
            'condition' => $this->variant->condition,
            'edition' => $this->variant->edition,
            'grading' => $this->variant->grading,
            'price_override' => $this->variant->price_override,
            'quantity' => $this->variant->quantity,
            'image_url' => $this->variant->image_url,
        ]);

        $this->assertInstanceOf(CollectableVariant::class, $reconstructed);
        $this->assertEquals($this->variant->id, $reconstructed->id);
        $this->assertEquals($this->variant->collectable_id, $reconstructed->collectable_id);
        $this->assertEquals($this->variant->name, $reconstructed->name);
        $this->assertEquals($this->variant->condition, $reconstructed->condition);
        $this->assertEquals($this->variant->edition, $reconstructed->edition);
        $this->assertEquals($this->variant->grading, $reconstructed->grading);
        $this->assertEquals($this->variant->price_override, $reconstructed->price_override);
        $this->assertEquals($this->variant->quantity, $reconstructed->quantity);
        $this->assertEquals($this->variant->image_url, $reconstructed->image_url);
    }

    public function testVariantUpdate(): void
    {
        $errors = $this->variant->update([
            'name' => 'Updated Variant',
            'condition' => 'Near Mint',
            'quantity' => 2,
        ]);

        $this->assertEmpty($errors);
        $this->assertEquals('Updated Variant', $this->variant->name);
        $this->assertEquals('Near Mint', $this->variant->condition);
        $this->assertEquals(2, $this->variant->quantity);
    }

    public function testVariantGetEffectivePrice(): void
    {
        $basePrice = 1000.00;

        // With price override
        $this->assertEquals(5000.00, $this->variant->getEffectivePrice($basePrice));

        // Without price override
        $variantNoOverride = CollectableVariant::create([
            'collectable_id' => '550e8400-e29b-41d4-a716-446655440000',
            'name' => 'No Override',
            'condition' => 'Mint',
            'quantity' => 1,
        ]);
        if ($variantNoOverride instanceof CollectableVariant) {
            $this->assertEquals($basePrice, $variantNoOverride->getEffectivePrice($basePrice));
        }
    }

    public function testVariantToArray(): void
    {
        $array = $this->variant->toArray();

        $this->assertArrayHasKey('id', $array);
        $this->assertArrayHasKey('collectable_id', $array);
        $this->assertArrayHasKey('name', $array);
        $this->assertArrayHasKey('condition', $array);
        $this->assertArrayHasKey('edition', $array);
        $this->assertArrayHasKey('grading', $array);
        $this->assertArrayHasKey('price_override', $array);
        $this->assertArrayHasKey('quantity', $array);
        $this->assertArrayHasKey('image_url', $array);
    }
}