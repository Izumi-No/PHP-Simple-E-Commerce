<?php

namespace Izumi\Backend\app\Models\Collectable;

use Izumi\Backend\app\Models\Collectable\Errors\InvalidNameError;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidDescriptionError;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidImagesError;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidPriceError;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidShopError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class Collectable extends Model
{
    private function __construct(
        public string $shop_id,
        public string $name,
        public string $description,
        public array $images,
        public float $price,
        public ?string $collection_id = null,
        public ?string $deleted_at = null,
        string $id = '',
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{shop_id: string, name: string, description: string, images?: array, price: float, collection_id?: ?string} $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $shopId = $data['shop_id'] ?? '';
        $name = $data['name'] ?? '';
        $description = $data['description'] ?? '';
        $images = $data['images'] ?? [];
        $price = $data['price'] ?? 0;
        $collectionId = $data['collection_id'] ?? null;

        $errors = self::validate($shopId, $name, $description, $images, $price, $collectionId);

        if ($errors !== []) {
            return $errors;
        }

        return new self($shopId, $name, $description, $images, (float) $price, $collectionId);
    }

    /**
     * @param array{id: string, shop_id: string, name: string, description: string, images: array, price: float, collection_id: ?string, deleted_at: ?string} $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            $data['shop_id'],
            $data['name'],
            $data['description'],
            is_array($data['images']) ? $data['images'] : json_decode($data['images'] ?? '[]', true),
            (float) $data['price'],
            $data['collection_id'] ?? null,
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
        $description = $data['description'] ?? $this->description;
        $images = array_key_exists('images', $data) ? $data['images'] : $this->images;
        $price = $data['price'] ?? $this->price;
        $collectionId = array_key_exists('collection_id', $data) ? $data['collection_id'] : $this->collection_id;

        $errors = self::validate($this->shop_id, $name, $description, $images, $price, $collectionId);

        if ($errors !== []) {
            return $errors;
        }

        $this->name = $name;
        $this->description = $description;
        $this->images = $images;
        $this->price = (float) $price;
        $this->collection_id = $collectionId;

        return [];
    }

    /**
     * @return array{id: string, shop_id: string, name: string, description: string, images: array, price: float, collection_id: ?string, deleted_at: ?string}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'shop_id' => $this->shop_id,
            'name' => $this->name,
            'description' => $this->description,
            'images' => $this->images,
            'price' => $this->price,
            'collection_id' => $this->collection_id,
            'deleted_at' => $this->deleted_at,
        ];
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $shopId, mixed $name, mixed $description, mixed $images, mixed $price, mixed $collectionId): array
    {
        $errors = [];

        if (!is_string($shopId) || trim($shopId) === '') {
            $errors[] = new InvalidShopError();
        }

        if (!is_string($name) || trim($name) === '') {
            $errors[] = new InvalidNameError();
        }

        if (!is_string($description) || trim($description) === '') {
            $errors[] = new InvalidDescriptionError();
        }

        if (!is_array($images)) {
            $errors[] = new InvalidImagesError();
        } else {
            foreach ($images as $img) {
                if (!is_string($img) || filter_var($img, FILTER_VALIDATE_URL) === false) {
                    $errors[] = new InvalidImagesError();
                    break;
                }
            }
        }

        if (!is_numeric($price) || $price < 0) {
            $errors[] = new InvalidPriceError();
        }

        if ($collectionId !== null && $collectionId !== '' && !is_string($collectionId)) {
            $errors[] = new \Izumi\Backend\app\Models\Collection\Errors\InvalidNameError(); // Reuse or create specific
        }

        return $errors;
    }
}