<?php

namespace Izumi\Backend\app\DTOs\Checkout;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\Attributes\Email;
use Izumi\Backend\app\Shared\Attributes\MaxLength;
use Izumi\Backend\app\Shared\Attributes\MinLength;
use Izumi\Backend\app\Shared\DTO;

final readonly class CheckoutCustomerDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Nome completo', example: 'Maria Silva')]
        #[MinLength(3)]
        #[MaxLength(120)]
        public string $name,

        #[ApiProperty(description: 'Email', example: 'maria@email.com')]
        #[Email]
        #[MaxLength(180)]
        public string $email,

        #[ApiProperty(description: 'CPF (apenas dígitos ou com máscara)', example: '529.982.247-25')]
        #[MinLength(11)]
        #[MaxLength(14)]
        public string $tax_id,

        #[ApiProperty(description: 'Celular com DDD', example: '(11) 99999-9999')]
        #[MinLength(10)]
        #[MaxLength(15)]
        public string $cellphone,
    ) {}
}
