<?php

namespace Izumi\Backend\app\DTOs\CollectableVariant;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\Attributes\MaxLength;
use Izumi\Backend\app\Shared\Attributes\Min;
use Izumi\Backend\app\Shared\Attributes\MinLength;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableVariantRequestDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Collectable ID', example: 'uuid')]
        public string $collectable_id,

        #[ApiProperty(description: 'Variant name', example: 'PSA 10 Gem Mint')]
        #[MinLength(1)]
        #[MaxLength(120)]
        public string $name,

        #[ApiProperty(description: 'Condition', example: 'Mint')]
        #[MinLength(1)]
        public string $condition,

        #[ApiProperty(description: 'Edition', example: '1st Edition')]
        #[MaxLength(100)]
        public string $edition = '',

        #[ApiProperty(description: 'Grading', example: 'PSA 10')]
        #[MaxLength(100)]
        public string $grading = '',

        #[ApiProperty(description: 'Price override (optional)', example: 5000.00)]
        #[Min(0)]
        public float $price_override = 0,

        #[ApiProperty(description: 'Quantity in stock', example: 1)]
        #[Min(0)]
        public int $quantity = 0,

        #[ApiProperty(description: 'Variant image URL', example: 'https://example.com/variant.jpg')]
        public string $image_url = '',
    ) {}
}