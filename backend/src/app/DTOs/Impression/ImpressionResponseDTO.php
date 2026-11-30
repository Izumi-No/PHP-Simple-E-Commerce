<?php

namespace Izumi\Backend\app\DTOs\Impression;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class ImpressionResponseDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'Impression ID')]
        public string $id,

        #[ApiProperty(description: 'User ID')]
        public string $user_id,

        #[ApiProperty(description: 'Collectable ID')]
        public string $collectable_id,

        #[ApiProperty(description: 'Rating (1-5)')]
        public int $rating,

        #[ApiProperty(description: 'Review content')]
        public ?string $content,

        #[ApiProperty(description: 'Array of review image URLs')]
        /** @var array<string> */
        public array $images,

        #[ApiProperty(description: 'Reviewer nickname')]
        public string $reviewer_nickname,

        #[ApiProperty(description: 'Created at')]
        public string $created_at,
    ) {}
}