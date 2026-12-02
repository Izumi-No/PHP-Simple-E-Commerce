<?php

declare(strict_types=1);

namespace Tests\Unit\Shipping;

use Izumi\Backend\app\Services\Shipping\CepLookup;
use PHPUnit\Framework\TestCase;

final class CepLookupTest extends TestCase
{
    private CepLookup $lookup;

    protected function setUp(): void
    {
        $this->lookup = new CepLookup(baseUrl: 'http://127.0.0.1:1', timeoutSeconds: 1);
    }

    public function testParseMapsViaCepFields(): void
    {
        $address = $this->lookup->parse([
            'cep' => '01310-100',
            'logradouro' => 'Avenida Paulista',
            'complemento' => 'de 612 a 1510 - lado par',
            'bairro' => 'Bela Vista',
            'localidade' => 'São Paulo',
            'uf' => 'SP',
        ]);

        $this->assertSame([
            'street' => 'Avenida Paulista',
            'neighborhood' => 'Bela Vista',
            'city' => 'São Paulo',
            'state' => 'SP',
            'complement' => 'de 612 a 1510 - lado par',
        ], $address);
    }

    public function testParseReturnsNullForUnknownCep(): void
    {
        $this->assertNull($this->lookup->parse(['erro' => true]));
    }

    public function testParseReturnsNullWhenThereIsNoUsefulField(): void
    {
        $this->assertNull($this->lookup->parse(['logradouro' => '', 'bairro' => '', 'localidade' => '']));
    }

    public function testParseNormalizesStateToUppercase(): void
    {
        $address = $this->lookup->parse([
            'logradouro' => 'Rua X',
            'bairro' => 'Centro',
            'localidade' => 'Campinas',
            'uf' => 'sp',
        ]);

        $this->assertSame('SP', $address['state']);
        $this->assertNull($address['complement']);
    }

    public function testLookupRejectsMalformedCepWithoutHttp(): void
    {
        $this->assertNull($this->lookup->lookup('123'));
        $this->assertNull($this->lookup->lookup(''));
    }
}
