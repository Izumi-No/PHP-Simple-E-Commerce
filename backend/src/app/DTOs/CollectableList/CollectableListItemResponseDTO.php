<?php

namespace Izumi\Backend\app\DTOs\CollectableList;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableListItemResponseDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'List item ID')]
        public string $id,

        #[ApiProperty(description: 'Collectable ID')]
        public string $collectable_id,

        #[ApiProperty(description: 'Variant ID')]
        public ?string $variant_id,

        #[ApiProperty(description: 'Quantity')]
        public int $quantity,

        #[ApiProperty(description: 'Collectable name')]
        public string $collectable_name,

        #[ApiProperty(description: 'Collectable primary image')]
        public string $collectable_image,

        #[ApiProperty(description: 'Collectable base price')]
        public float $collectable_price,

        #[ApiProperty(description: 'Variant name')]
        public ?string $variant_name,

        #[ApiProperty(description: 'Variant condition')]
        public ?string $variant_condition,

        #[ApiProperty(description: 'Variant price override')]
        public ?float $variant_price_override,

        #[ApiProperty(description: 'Effective price (variant override or base)')]
        public float $effective_price,

        #[ApiProperty(description: 'Variant image')]
        public ?string $variant_image,
    ) {}
}