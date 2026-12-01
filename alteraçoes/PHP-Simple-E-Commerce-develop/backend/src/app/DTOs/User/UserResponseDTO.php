<?php

namespace Izumi\Backend\app\DTOs\User;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class UserResponseDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'User ID')]
        public string $id,

        #[ApiProperty(description: 'Display name')]
        public string $name,

        #[ApiProperty(description: 'Unique nickname')]
        public string $nickname,

        #[ApiProperty(description: 'Password login email, when available')]
        public ?string $email,

        #[ApiProperty(description: 'Owned shop ID, when available')]
        public ?string $shop_id,

        #[ApiProperty(description: 'Account creation timestamp')]
        public ?string $created_at,
    ) {}
}
