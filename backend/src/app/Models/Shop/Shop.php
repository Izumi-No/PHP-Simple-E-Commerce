<?php

namespace Izumi\Backend\app\Models\Shop;

use Izumi\Backend\app\Models\Shop\Errors\InvalidBannerError;
use Izumi\Backend\app\Models\Shop\Errors\InvalidNameError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class Shop extends Model
{
    private function __construct(
        public string $name,
        public ?string $banner,
        public string $owner,
        string $id = '',
        public ?string $created_at = null,
        public ?string $updated_at = null,
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{name?: string, banner?: ?string, owner: string} $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $name = $data['name'] ?? '';
        $banner = $data['banner'] ?? null;
        $owner = $data['owner'] ?? '';

        $errors = self::validate($name, $banner);

        if ($errors !== []) {
            return $errors;
        }

        $now = date('Y-m-d H:i:s');

        return new self($name, $banner, $owner, '', $now, $now);
    }

    /**
     * @param array{id: string, name: string, banner: ?string, owner: string, created_at?: ?string, updated_at?: ?string} $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            $data['name'],
            $data['banner'] ?? null,
            $data['owner'],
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
        $banner = array_key_exists('banner', $data) ? $data['banner'] : $this->banner;

        $errors = self::validate($name, $banner);

        if ($errors !== []) {
            return $errors;
        }

        $this->name = $name;
        $this->banner = $banner;
        $this->updated_at = date('Y-m-d H:i:s');

        return [];
    }

    /**
     * @return array{id: string, name: string, banner: ?string, owner: string, created_at: ?string, updated_at: ?string}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'banner' => $this->banner,
            'owner' => $this->owner,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $name, mixed $banner): array
    {
        $errors = [];

        if (!is_string($name) || trim($name) === '') {
            $errors[] = new InvalidNameError();
        }

        if ($banner !== null && !is_string($banner)) {
            $errors[] = new InvalidBannerError();
        }

        if (is_string($banner) && $banner !== '' && filter_var($banner, FILTER_VALIDATE_URL) === false) {
            $errors[] = new InvalidBannerError();
        }

        return $errors;
    }
}
