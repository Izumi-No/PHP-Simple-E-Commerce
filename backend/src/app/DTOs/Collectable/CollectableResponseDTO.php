<?php

namespace Izumi\Backend\app\DTOs\Collectable;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableResponseDTO extends DTO
{
    /** @param array<CollectableVariantResponseDTO> $variants */
    /** @param array<TagResponseDTO> $tags */
    public function __construct(
        #[ApiProperty(description: 'Collectable ID')]
        public string $id,

        #[ApiProperty(description: 'Shop ID')]
        public string $shop_id,

        #[ApiProperty(description: 'Collection ID')]
        public ?string $collection_id,

        #[ApiProperty(description: 'Collectable name')]
        public string $name,

        #[ApiProperty(description: 'Collectable description')]
        public string $description,

        #[ApiProperty(description: 'Array of image URLs')]
        /** @var array<string> */
        public array $images,

        #[ApiProperty(description: 'Base price')]
        public float $price,

        #[ApiProperty(description: 'Variants of this collectable')]
        public array $variants = [],

        #[ApiProperty(description: 'Tags associated with this collectable')]
        public array $tags = [],
    ) {}
}