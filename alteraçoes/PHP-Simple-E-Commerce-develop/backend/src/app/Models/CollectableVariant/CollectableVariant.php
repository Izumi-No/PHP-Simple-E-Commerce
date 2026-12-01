<?php

namespace Izumi\Backend\app\Models\CollectableVariant;

use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidNameError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidConditionError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidPriceOverrideError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidQuantityError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidImageUrlError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidCollectableError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class CollectableVariant extends Model
{
    private const VALID_CONDITIONS = ['Mint', 'Near Mint', 'Excellent', 'Good', 'Light Played', 'Played', 'Poor'];

    private function __construct(
        public string $collectable_id,
        public string $name,
        public string $condition,
        public ?string $edition,
        public ?string $grading,
        public ?float $price_override,
        public int $quantity,
        public ?string $image_url,
        public ?string $deleted_at = null,
        string $id = '',
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{collectable_id: string, name: string, condition: string, edition?: ?string, grading?: ?string, price_override?: ?float, quantity?: int, image_url?: ?string} $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $collectableId = $data['collectable_id'] ?? '';
        $name = $data['name'] ?? '';
        $condition = $data['condition'] ?? '';
        $edition = $data['edition'] ?? null;
        $grading = $data['grading'] ?? null;
        $priceOverride = $data['price_override'] ?? null;
        $quantity = $data['quantity'] ?? 0;
        $imageUrl = $data['image_url'] ?? null;

        $errors = self::validate($collectableId, $name, $condition, $priceOverride, $quantity, $imageUrl);

        if ($errors !== []) {
            return $errors;
        }

        return new self($collectableId, $name, $condition, $edition, $grading, $priceOverride, (int) $quantity, $imageUrl);
    }

    /**
     * @param array{id: string, collectable_id: string, name: string, condition: string, edition: ?string, grading: ?string, price_override: ?float, quantity: int, image_url: ?string, deleted_at: ?string} $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            $data['collectable_id'],
            $data['name'],
            $data['condition'],
            $data['edition'] ?? null,
            $data['grading'] ?? null,
            $data['price_override'] !== null ? (float) $data['price_override'] : null,
            (int) $data['quantity'],
            $data['image_url'] ?? null,
            $data['deleted_at'] ?? null,
            $data['id'],
        );
    }

    /**
     * @return list<Error>
     */
    public function update(array $data): array
    {
        $name = $data['name'] ?? $this->name;
        $condition = $data['condition'] ?? $this->condition;
        $edition = array_key_exists('edition', $data) ? $data['edition'] : $this->edition;
        $grading = array_key_exists('grading', $data) ? $data['grading'] : $this->grading;
        $priceOverride = array_key_exists('price_override', $data) ? $data['price_override'] : $this->price_override;
        $quantity = $data['quantity'] ?? $this->quantity;
        $imageUrl = array_key_exists('image_url', $data) ? $data['image_url'] : $this->image_url;

        $errors = self::validate($this->collectable_id, $name, $condition, $priceOverride, $quantity, $imageUrl);

        if ($errors !== []) {
            return $errors;
        }

        $this->name = $name;
        $this->condition = $condition;
        $this->edition = $edition;
        $this->grading = $grading;
        $this->price_override = $priceOverride !== null ? (float) $priceOverride : null;
        $this->quantity = (int) $quantity;
        $this->image_url = $imageUrl;

        return [];
    }

    /**
     * @return array{id: string, collectable_id: string, name: string, condition: string, edition: ?string, grading: ?string, price_override: ?float, quantity: int, image_url: ?string, deleted_at: ?string}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'collectable_id' => $this->collectable_id,
            'name' => $this->name,
            'condition' => $this->condition,
            'edition' => $this->edition,
            'grading' => $this->grading,
            'price_override' => $this->price_override,
            'quantity' => $this->quantity,
            'image_url' => $this->image_url,
            'deleted_at' => $this->deleted_at,
        ];
    }

    public function getEffectivePrice(float $basePrice): float
    {
        return $this->price_override !== null ? $this->price_override : $basePrice;
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $collectableId, mixed $name, mixed $condition, mixed $priceOverride, mixed $quantity, mixed $imageUrl): array
    {
        $errors = [];

        if (!is_string($collectableId) || trim($collectableId) === '') {
            $errors[] = new InvalidCollectableError();
        }

        if (!is_string($name) || trim($name) === '') {
            $errors[] = new InvalidNameError();
        }

        if (!is_string($condition) || !in_array($condition, self::VALID_CONDITIONS, true)) {
            $errors[] = new InvalidConditionError();
        }

        if ($priceOverride !== null && (!is_numeric($priceOverride) || $priceOverride < 0)) {
            $errors[] = new InvalidPriceOverrideError();
        }

        if (!is_int($quantity) || $quantity < 0) {
            $errors[] = new InvalidQuantityError();
        }

        if ($imageUrl !== null && $imageUrl !== '' && filter_var($imageUrl, FILTER_VALIDATE_URL) === false) {
            $errors[] = new InvalidImageUrlError();
        }

        return $errors;
    }
}