<?php

namespace Izumi\Backend\app\Models\Tag;

use Izumi\Backend\app\Models\Tag\Errors\InvalidNameError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class Tag extends Model
{
    private function __construct(
        public string $name,
        public string $shop,
        string $id = '',
        public ?string $created_at = null,
        public ?string $updated_at = null,
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{name?: string, shop?: string, shop_id?: string} $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $name = $data['name'] ?? '';
        $shop = $data['shop'] ?? $data['shop_id'] ?? '';

        $errors = self::validate($name);

        if ($errors !== []) {
            return $errors;
        }

        $now = date('Y-m-d H:i:s');

        return new self($name, $shop, '', $now, $now);
    }

    /**
     * @param array{id: string, name: string, shop?: string, shop_id?: string, created_at?: ?string, updated_at?: ?string} $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            $data['name'],
            $data['shop'] ?? $data['shop_id'] ?? '',
            $data['id'],
            $data['created_at'] ?? null,
            $data['updated_at'] ?? null,
        );
    }

    /**
     * @return list<Error>
     */
    public function update(array $data): array
    {
        $name = $data['name'] ?? $this->name;

        $errors = self::validate($name);

        if ($errors !== []) {
            return $errors;
        }

        $this->name = $name;
        $this->updated_at = date('Y-m-d H:i:s');

        return [];
    }

    /**
     * @return array{id: string, name: string, shop: string, shop_id: string, created_at: ?string, updated_at: ?string}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'shop' => $this->shop,
            'shop_id' => $this->shop,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $name): array
    {
        $errors = [];

        if (!is_string($name) || trim($name) === '') {
            $errors[] = new InvalidNameError();
        }

        return $errors;
    }
}
