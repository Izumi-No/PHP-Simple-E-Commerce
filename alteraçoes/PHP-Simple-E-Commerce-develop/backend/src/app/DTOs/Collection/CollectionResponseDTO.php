<?php

namespace Izumi\Backend\app\DTOs\Collection;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectionResponseDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Collection ID')]
        public string $id,

        #[ApiProperty(description: 'Collection name')]
        public string $name,

        #[ApiProperty(description: 'Collection description')]
        public ?string $description,

        #[ApiProperty(description: 'Collection image URL')]
        public ?string $image_url,

        #[ApiProperty(description: 'Franchise name')]
        public ?string $franchise,

        #[ApiProperty(description: 'Release date')]
        public ?string $release_date,

        #[ApiProperty(description: 'Number of collectables in this collection')]
        public int $collectables_count = 0,
    ) {}
}