<?php

namespace Izumi\Backend\app\DTOs\Checkout;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\Attributes\MaxLength;
use Izumi\Backend\app\Shared\Attributes\MinLength;
use Izumi\Backend\app\Shared\DTO;

final readonly class CheckoutAddressDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'CEP (8 dígitos, com ou sem traço)', example: '01310-100')]
        #[MinLength(8)]
        #[MaxLength(9)]
        public string $zip_code,

        #[ApiProperty(description: 'Rua', example: 'Av. Paulista')]
        #[MinLength(3)]
        #[MaxLength(180)]
        public string $street,

        #[ApiProperty(description: 'Número', example: '1000')]
        #[MinLength(1)]
        #[MaxLength(10)]
        public string $number,

        #[ApiProperty(description: 'Bairro', example: 'Bela Vista')]
        #[MinLength(2)]
        #[MaxLength(120)]
        public string $neighborhood,

        #[ApiProperty(description: 'Cidade', example: 'São Paulo')]
        #[MinLength(2)]
        #[MaxLength(120)]
        public string $city,

        #[ApiProperty(description: 'UF (2 letras)', example: 'SP')]
        #[MinLength(2)]
        #[MaxLength(2)]
        public string $state,

        #[ApiProperty(description: 'Complemento (opcional)', example: 'Apto 42')]
        #[MaxLength(120)]
        public ?string $complement = null,
    ) {}
}
