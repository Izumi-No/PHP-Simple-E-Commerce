<?php

namespace Izumi\Backend\app\DTOs\Collection;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\Attributes\MaxLength;
use Izumi\Backend\app\Shared\Attributes\MinLength;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectionRequestDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Collection name', example: 'Pokémon Base Set')]
        #[MinLength(1)]
        #[MaxLength(120)]
        public string $name,

        #[ApiProperty(description: 'Collection description', example: 'First edition Pokémon TCG set')]
        public string $description = '',

        #[ApiProperty(description: 'Collection image URL', example: 'https://example.com/collection.jpg')]
        public string $image_url = '',

        #[ApiProperty(description: 'Franchise name', example: 'Pokémon')]
        #[MaxLength(100)]
        public string $franchise = '',

        #[ApiProperty(description: 'Release date (YYYY-MM-DD)', example: '1999-01-09')]
        public string $release_date = '',
    ) {}
}