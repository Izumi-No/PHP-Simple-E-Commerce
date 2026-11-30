<?php

namespace Izumi\Backend\app\Models\Collection;

use Izumi\Backend\app\Models\Collection\Errors\InvalidNameError;
use Izumi\Backend\app\Models\Collection\Errors\InvalidImageUrlError;
use Izumi\Backend\app\Models\Collection\Errors\InvalidReleaseDateError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class Collection extends Model
{
    private function __construct(
        public string $name,
        public ?string $description,
        public ?string $image_url,
        public ?string $franchise,
        public ?string $release_date,
        public ?string $deleted_at = null,
        string $id = '',
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{name?: string, description?: ?string, image_url?: ?string, franchise?: ?string, release_date?: ?string} $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $name = $data['name'] ?? '';
        $description = $data['description'] ?? null;
        $imageUrl = $data['image_url'] ?? null;
        $franchise = $data['franchise'] ?? null;
        $releaseDate = $data['release_date'] ?? null;

        $errors = self::validate($name, $imageUrl, $releaseDate);

        if ($errors !== []) {
            return $errors;
        }

        return new self($name, $description, $imageUrl, $franchise, $releaseDate);
    }

    /**
     * @param array{id: string, name: string, description: ?string, image_url: ?string, franchise: ?string, release_date: ?string, deleted_at: ?string} $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            $data['name'],
            $data['description'] ?? null,
            $data['image_url'] ?? null,
            $data['franchise'] ?? null,
            $data['release_date'] ?? null,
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
        $description = array_key_exists('description', $data) ? $data['description'] : $this->description;
        $imageUrl = array_key_exists('image_url', $data) ? $data['image_url'] : $this->image_url;
        $franchise = array_key_exists('franchise', $data) ? $data['franchise'] : $this->franchise;
        $releaseDate = array_key_exists('release_date', $data) ? $data['release_date'] : $this->release_date;

        $errors = self::validate($name, $imageUrl, $releaseDate);

        if ($errors !== []) {
            return $errors;
        }

        $this->name = $name;
        $this->description = $description;
        $this->image_url = $imageUrl;
        $this->franchise = $franchise;
        $this->release_date = $releaseDate;

        return [];
    }

    /**
     * @return array{id: string, name: string, description: ?string, image_url: ?string, franchise: ?string, release_date: ?string, deleted_at: ?string}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'image_url' => $this->image_url,
            'franchise' => $this->franchise,
            'release_date' => $this->release_date,
            'deleted_at' => $this->deleted_at,
        ];
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $name, mixed $imageUrl, mixed $releaseDate): array
    {
        $errors = [];

        if (!is_string($name) || trim($name) === '') {
            $errors[] = new InvalidNameError();
        }

        if ($imageUrl !== null && !is_string($imageUrl)) {
            $errors[] = new InvalidImageUrlError();
        }

        if (is_string($imageUrl) && $imageUrl !== '' && filter_var($imageUrl, FILTER_VALIDATE_URL) === false) {
            $errors[] = new InvalidImageUrlError();
        }

        if ($releaseDate !== null && $releaseDate !== '') {
            $date = \DateTime::createFromFormat('Y-m-d', $releaseDate);
            if ($date === false || $date->format('Y-m-d') !== $releaseDate) {
                $errors[] = new InvalidReleaseDateError();
            }
        }

        return $errors;
    }
}