<?php

namespace Izumi\Backend\app\DTOs\Shipping;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class ShippingQuoteRequestDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'CEP de destino (8 dígitos, com ou sem traço)', example: '01310-100')]
        public string $cep,

        #[ApiProperty(description: 'Itens do carrinho: lista de {collectable_id, variant_id?, quantity}', example: [['collectable_id' => 'uuid', 'variant_id' => null, 'quantity' => 1]])]
        public array $items,
    ) {}
}
