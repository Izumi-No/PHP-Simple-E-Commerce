<?php

namespace Izumi\Backend\app\Models\CollectableListItem;

use Izumi\Backend\app\Models\CollectableListItem\Errors\InvalidQuantityError;
use Izumi\Backend\app\Models\CollectableListItem\Errors\InvalidListError;
use Izumi\Backend\app\Models\CollectableListItem\Errors\InvalidCollectableError;
use Izumi\Backend\app\Models\CollectableListItem\Errors\InvalidVariantError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class CollectableListItem extends Model
{
    private function __construct(
        public string $list_id,
        public string $collectable_id,
        public ?string $variant_id,
        public int $quantity,
        public ?string $deleted_at = null,
        string $id = '',
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{list_id: string, collectable_id: string, variant_id?: ?string, quantity?: int} $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $listId = $data['list_id'] ?? '';
        $collectableId = $data['collectable_id'] ?? '';
        $variantId = $data['variant_id'] ?? null;
        $quantity = $data['quantity'] ?? 1;

        $errors = self::validate($listId, $collectableId, $variantId, $quantity);

        if ($errors !== []) {
            return $errors;
        }

        return new self($listId, $collectableId, $variantId, (int) $quantity);
    }

    /**
     * @param array{id: string, list_id: string, collectable_id: string, variant_id: ?string, quantity: int, deleted_at: ?string} $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            $data['list_id'],
            $data['collectable_id'],
            $data['variant_id'] ?? null,
            (int) $data['quantity'],
            $data['deleted_at'] ?? null,
            $data['id'],
        );
    }

    /**
     * @return list<Error>
     */
    public function update(array $data): array
    {
        $quantity = $data['quantity'] ?? $this->quantity;
        $variantId = array_key_exists('variant_id', $data) ? $data['variant_id'] : $this->variant_id;

        $errors = self::validate($this->list_id, $this->collectable_id, $variantId, $quantity);

        if ($errors !== []) {
            return $errors;
        }

        $this->quantity = (int) $quantity;
        $this->variant_id = $variantId;

        return [];
    }

    /**
     * @return array{id: string, list_id: string, collectable_id: string, variant_id: ?string, quantity: int, deleted_at: ?string}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'list_id' => $this->list_id,
            'collectable_id' => $this->collectable_id,
            'variant_id' => $this->variant_id,
            'quantity' => $this->quantity,
            'deleted_at' => $this->deleted_at,
        ];
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $listId, mixed $collectableId, mixed $variantId, mixed $quantity): array
    {
        $errors = [];

        if (!is_string($listId) || trim($listId) === '') {
            $errors[] = new InvalidListError();
        }

        if (!is_string($collectableId) || trim($collectableId) === '') {
            $errors[] = new InvalidCollectableError();
        }

        if ($variantId !== null && $variantId !== '' && !is_string($variantId)) {
            $errors[] = new InvalidVariantError();
        }

        if (!is_int($quantity) || $quantity < 1) {
            $errors[] = new InvalidQuantityError();
        }

        return $errors;
    }
}