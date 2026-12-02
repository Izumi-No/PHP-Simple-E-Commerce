<?php

namespace Izumi\Backend\app\DTOs\Checkout;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\Attributes\MaxLength;
use Izumi\Backend\app\Shared\DTO;

final readonly class CheckoutCreateRequestDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Dados do cliente (CheckoutCustomerDTO)', example: ['name' => 'Maria Silva', 'email' => 'maria@email.com', 'tax_id' => '52998224725', 'cellphone' => '11999999999'])]
        public array $customer,

        #[ApiProperty(description: 'Endereço de entrega (CheckoutAddressDTO). Obrigatório exceto para retirada.', example: ['zip_code' => '01310-100', 'street' => 'Av. Paulista', 'number' => '1000', 'neighborhood' => 'Bela Vista', 'city' => 'São Paulo', 'state' => 'SP'])]
        public ?array $address,

        #[ApiProperty(description: 'Método de entrega escolhido na cotação de frete', example: 'pac')]
        #[MaxLength(20)]
        public string $shipping_method,
    ) {}
}
