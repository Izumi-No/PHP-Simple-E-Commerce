<?php

namespace Izumi\Backend\app\DTOs\CollectableList;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\Attributes\Min;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableListItemRequestDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Collectable ID', example: 'uuid')]
        public string $collectable_id,

        #[ApiProperty(description: 'Variant ID (optional)', example: 'uuid')]
        public ?string $variant_id = null,

        #[ApiProperty(description: 'Quantity (min 1 for cart)', example: 1)]
        #[Min(1)]
        public int $quantity = 1,
    ) {}
}