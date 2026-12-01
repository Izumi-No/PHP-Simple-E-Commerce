<?php

namespace Izumi\Backend\app\Models\Impression;

use Izumi\Backend\app\Models\Impression\Errors\InvalidRatingError;
use Izumi\Backend\app\Models\Impression\Errors\InvalidContentError;
use Izumi\Backend\app\Models\Impression\Errors\InvalidImagesError;
use Izumi\Backend\app\Models\Impression\Errors\InvalidUserError;
use Izumi\Backend\app\Models\Impression\Errors\InvalidCollectableError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class Impression extends Model
{
    private function __construct(
        public string $user_id,
        public string $collectable_id,
        public int $rating,
        public ?string $content,
        public array $images,
        public ?string $deleted_at = null,
        string $id = '',
        public ?string $created_at = null,
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{user_id: string, collectable_id: string, rating: int, content?: ?string, images?: array} $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $userId = $data['user_id'] ?? '';
        $collectableId = $data['collectable_id'] ?? '';
        $rating = $data['rating'] ?? 0;
        $content = $data['content'] ?? null;
        $images = $data['images'] ?? [];

        $errors = self::validate($userId, $collectableId, $rating, $content, $images);

        if ($errors !== []) {
            return $errors;
        }

        return new self($userId, $collectableId, (int) $rating, $content, $images, null, '', date('Y-m-d H:i:s'));
    }

    /**
     * @param array{id: string, user_id: string, collectable_id: string, rating: int, content: ?string, images: array, deleted_at?: ?string, created_at?: ?string} $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            $data['user_id'],
            $data['collectable_id'],
            (int) $data['rating'],
            $data['content'] ?? null,
            is_array($data['images']) ? $data['images'] : json_decode($data['images'] ?? '[]', true),
            $data['deleted_at'] ?? null,
            $data['id'],
            $data['created_at'] ?? null,
        );
    }

    /**
     * @return list<Error>
     */
    public function update(array $data): array
    {
        $rating = $data['rating'] ?? $this->rating;
        $content = array_key_exists('content', $data) ? $data['content'] : $this->content;
        $images = array_key_exists('images', $data) ? $data['images'] : $this->images;

        $errors = self::validate($this->user_id, $this->collectable_id, $rating, $content, $images);

        if ($errors !== []) {
            return $errors;
        }

        $this->rating = (int) $rating;
        $this->content = $content;
        $this->images = $images;

        return [];
    }

    /**
     * @return array{id: string, user_id: string, collectable_id: string, rating: int, content: ?string, images: array, deleted_at: ?string, created_at: ?string}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'collectable_id' => $this->collectable_id,
            'rating' => $this->rating,
            'content' => $this->content,
            'images' => $this->images,
            'deleted_at' => $this->deleted_at,
            'created_at' => $this->created_at,
        ];
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $userId, mixed $collectableId, mixed $rating, mixed $content, mixed $images): array
    {
        $errors = [];

        if (!is_string($userId) || trim($userId) === '') {
            $errors[] = new InvalidUserError();
        }

        if (!is_string($collectableId) || trim($collectableId) === '') {
            $errors[] = new InvalidCollectableError();
        }

        if (!is_int($rating) || $rating < 1 || $rating > 5) {
            $errors[] = new InvalidRatingError();
        }

        if ($content !== null && (!is_string($content) || trim($content) === '')) {
            $errors[] = new InvalidContentError();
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

        return $errors;
    }
}