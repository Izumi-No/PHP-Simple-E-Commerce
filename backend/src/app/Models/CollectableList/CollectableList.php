<?php

namespace Izumi\Backend\app\Models\CollectableList;

use Izumi\Backend\app\Models\CollectableList\Errors\InvalidTypeError;
use Izumi\Backend\app\Models\CollectableList\Errors\InvalidUserError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class CollectableList extends Model
{
    private const VALID_TYPES = ['cart', 'wishlist'];

    private function __construct(
        public string $user_id,
        public string $type,
        public ?string $deleted_at = null,
        string $id = '',
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{user_id: string, type: string} $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $userId = $data['user_id'] ?? '';
        $type = $data['type'] ?? '';

        $errors = self::validate($userId, $type);

        if ($errors !== []) {
            return $errors;
        }

        return new self($userId, $type);
    }

    /**
     * @param array{id: string, user_id: string, type: string, deleted_at: ?string} $data
     */
    public static function fromArray(array $data): self
    {
        return new self($data['user_id'], $data['type'], $data['deleted_at'] ?? null, $data['id']);
    }

    /**
     * @return list<Error>
     */
    public function update(array $data): array
    {
        // Lists are immutable after creation (type cannot change)
        return [];
    }

    /**
     * @return array{id: string, user_id: string, type: string, deleted_at: ?string}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'type' => $this->type,
            'deleted_at' => $this->deleted_at,
        ];
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $userId, mixed $type): array
    {
        $errors = [];

        if (!is_string($userId) || trim($userId) === '') {
            $errors[] = new InvalidUserError();
        }

        if (!is_string($type) || !in_array($type, self::VALID_TYPES, true)) {
            $errors[] = new InvalidTypeError();
        }

        return $errors;
    }
}