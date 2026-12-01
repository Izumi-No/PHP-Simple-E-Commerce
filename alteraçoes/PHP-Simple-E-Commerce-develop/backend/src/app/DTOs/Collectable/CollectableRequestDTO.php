<?php

namespace Izumi\Backend\app\DTOs\Collectable;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\Attributes\MaxLength;
use Izumi\Backend\app\Shared\Attributes\Min;
use Izumi\Backend\app\Shared\Attributes\MinLength;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableRequestDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Shop ID', example: 'uuid')]
        public string $shop_id,

        #[ApiProperty(description: 'Collection ID (optional)', example: 'uuid')]
        public ?string $collection_id = null,

        #[ApiProperty(description: 'Collectable name', example: 'Charizard Holo')]
        #[MinLength(1)]
        #[MaxLength(120)]
        public string $name,

        #[ApiProperty(description: 'Collectable description', example: 'First edition Charizard holographic card')]
        #[MinLength(1)]
        public string $description,

        #[ApiProperty(description: 'Array of image URLs', example: '["https://example.com/img1.jpg", "https://example.com/img2.jpg"]')]
        /** @var array<string> */
        public array $images = [],

        #[ApiProperty(description: 'Base price', example: 1500.00)]
        #[Min(0)]
        public float $price,
    ) {}
}