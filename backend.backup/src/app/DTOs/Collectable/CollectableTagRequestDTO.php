<?php

namespace Izumi\Backend\app\DTOs\Collectable;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class CollectableTagRequestDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Tag ID to attach/detach', example: 'uuid')]
        public string $tag_id,
    ) {}
}