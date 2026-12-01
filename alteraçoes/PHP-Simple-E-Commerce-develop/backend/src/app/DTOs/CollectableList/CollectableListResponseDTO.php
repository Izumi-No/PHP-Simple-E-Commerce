<?php

namespace Izumi\Backend\app\DTOs\CollectableList;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableListResponseDTO extends DTO
{
    /** @param array<CollectableListItemResponseDTO> $items */
    public function __construct(
        #[ApiProperty(description: 'List ID')]
        public string $id,

        #[ApiProperty(description: 'User ID')]
        public string $user_id,

        #[ApiProperty(description: 'List type (cart or wishlist)')]
        public string $type,

        #[ApiProperty(description: 'Items in the list')]
        public array $items = [],

        #[ApiProperty(description: 'Total items count')]
        public int $total_items = 0,

        #[ApiProperty(description: 'Total price (cart only)')]
        public float $total_price = 0.0,
    ) {}
}