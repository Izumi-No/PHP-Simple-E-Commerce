<?php

namespace Izumi\Backend\app\DTOs\Collectable;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableCollectionResponseDTO extends DTO
{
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

        #[ApiProperty(description: 'Primary image URL')]
        public string $image,

        #[ApiProperty(description: 'Base price')]
        public float $price,

        #[ApiProperty(description: 'Number of variants')]
        public int $variants_count = 0,

        #[ApiProperty(description: 'Total stock across variants')]
        public int $stock = 0,
    ) {}
}