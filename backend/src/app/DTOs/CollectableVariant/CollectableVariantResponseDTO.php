<?php

namespace Izumi\Backend\app\DTOs\CollectableVariant;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableVariantResponseDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Variant ID')]
        public string $id,

        #[ApiProperty(description: 'Collectable ID')]
        public string $collectable_id,

        #[ApiProperty(description: 'Variant name')]
        public string $name,

        #[ApiProperty(description: 'Condition')]
        public string $condition,

        #[ApiProperty(description: 'Edition')]
        public ?string $edition,

        #[ApiProperty(description: 'Grading')]
        public ?string $grading,

        #[ApiProperty(description: 'Price override')]
        public ?float $price_override,

        #[ApiProperty(description: 'Quantity in stock')]
        public int $quantity,

        #[ApiProperty(description: 'Variant image URL')]
        public ?string $image_url,
    ) {}
}