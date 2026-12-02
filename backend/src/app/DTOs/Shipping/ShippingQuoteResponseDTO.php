<?php

namespace Izumi\Backend\app\DTOs\Shipping;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class ShippingQuoteResponseDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'CEP normalizado (8 dígitos)', example: '01310100')]
        public string $cep,

        #[ApiProperty(description: 'Subtotal dos itens em BRL', example: 189.9)]
        public float $subtotal,

        #[ApiProperty(description: 'Peso total estimado em kg', example: 0.7)]
        public float $weight_kg,

        #[ApiProperty(description: 'Limite para frete grátis', example: 199.0)]
        public float $free_shipping_threshold,

        #[ApiProperty(description: 'Se o frete grátis foi aplicado', example: false)]
        public bool $free_shipping_applied,

        #[ApiProperty(description: 'Opções de entrega disponíveis', example: [['id' => 'pac', 'name' => 'Entrega fofa (econômica)', 'price' => 16.39, 'prazo_dias' => 5, 'prazo_label' => '5–9 dias úteis', 'free' => false]])]
        public array $options,

        #[ApiProperty(description: 'Endereço sugerido pelo CEP (null quando o CEP não é encontrado)', example: ['street' => 'Avenida Paulista', 'neighborhood' => 'Bela Vista', 'city' => 'São Paulo', 'state' => 'SP', 'complement' => null])]
        public ?array $address = null,
    ) {}
}
