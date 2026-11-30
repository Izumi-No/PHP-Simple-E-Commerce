<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Shop\Shop;
use Izumi\Backend\app\Models\Shop\Errors\InvalidBannerError;
use Izumi\Backend\app\Models\Shop\Errors\InvalidShopNameError;
use Izumi\Backend\app\Shared\Errors\Error;

final class ShopFactory extends Factory
{
    private static array $usedNames = [];

    public static function make(array $attributes = []): Shop
    {
        $ownerId = $attributes['owner_id'] ?? self::faker()->uuid();

        // Generate unique shop name
        $baseName = $attributes['name'] ?? self::faker()->unique()->company();
        $name = $baseName;
        $counter = 1;
        while (in_array(strtolower($name), self::$usedNames)) {
            $name = $baseName . ' ' . $counter++;
        }
        self::$usedNames[] = strtolower($name);

        $banner = $attributes['banner'] ?? null;

        $shop = Shop::create([
            'owner' => $ownerId,
            'name' => $name,
            'banner' => $banner,
        ]);

        if (is_array($shop)) {
            $errors = array_map(fn (Error $e) => $e->message, $shop);
            throw new \RuntimeException('Failed to create Shop: ' . implode(', ', $errors));
        }

        return $shop;
    }

    public static function makeForOwner(string $ownerId, array $attributes = []): Shop
    {
        return self::make(array_merge(['owner_id' => $ownerId], $attributes));
    }
}