<?php

namespace Izumi\Backend\app\DTOs\Impression;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\Attributes\Max;
use Izumi\Backend\app\Shared\Attributes\Min;
use Izumi\Backend\app\Shared\DTO;

final readonly class ImpressionRequestDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Rating (1-5)', example: 5)]
        #[Min(1)]
        #[Max(5)]
        public int $rating,

        #[ApiProperty(description: 'Review content', example: 'Amazing card, perfect condition!')]
        public ?string $content = null,

        #[ApiProperty(description: 'Array of review image URLs', example: '["https://example.com/review1.jpg"]')]
        /** @var array<string> */
        public array $images = [],
    ) {}
}