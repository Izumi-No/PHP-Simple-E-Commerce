<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Collection\Collection;
use Izumi\Backend\app\Models\Collection\Errors\InvalidCollectionNameError;
use Izumi\Backend\app\Models\Collection\Errors\InvalidCollectionDescriptionError;
use Izumi\Backend\app\Models\Collection\Errors\InvalidCollectionImageUrlError;
use Izumi\Backend\app\Models\Collection\Errors\InvalidCollectionFranchiseError;
use Izumi\Backend\app\Models\Collection\Errors\InvalidCollectionReleaseDateError;
use Izumi\Backend\app\Shared\Errors\Error;

final class CollectionFactory extends Factory
{
    private static array $franchises = [
        'Pop Mart', 'Sonny Angel', 'Labubu', 'Molly', 'Dimoo', 'Skullpanda',
        'The Monsters', 'Hirari', 'Pucky', 'Crybaby', 'Hacipupu', 'Space Molly'
    ];

    private static array $usedNames = [];

    public static function make(array $attributes = []): Collection
    {
        // Generate unique collection name
        $baseName = $attributes['name'] ?? self::faker()->unique()->word() . ' ' . self::faker()->randomElement(['Series', 'Collection', 'Edition', 'Drop']);
        $name = $baseName;
        $counter = 1;
        while (in_array(strtolower($name), self::$usedNames)) {
            $name = $baseName . ' ' . $counter++;
        }
        self::$usedNames[] = strtolower($name);

        $description = $attributes['description'] ?? self::faker()->sentence(12);
        $imageUrl = $attributes['image_url'] ?? 'https://picsum.photos/seed/' . self::faker()->uuid() . '/800/800.jpg';
        $franchise = $attributes['franchise'] ?? self::faker()->randomElement(self::$franchises);
        $releaseDate = $attributes['release_date'] ?? self::faker()->date('Y-m-d', '-6 months');

        $collection = Collection::create([
            'name' => $name,
            'description' => $description,
            'image_url' => $imageUrl,
            'franchise' => $franchise,
            'release_date' => $releaseDate,
        ]);

        if (is_array($collection)) {
            $errors = array_map(fn (Error $e) => $e->message, $collection);
            throw new \RuntimeException('Failed to create Collection: ' . implode(', ', $errors));
        }

        return $collection;
    }
}