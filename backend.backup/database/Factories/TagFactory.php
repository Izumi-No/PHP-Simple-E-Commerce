<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Tag\Tag;
use Izumi\Backend\app\Models\Tag\Errors\InvalidTagNameError;
use Izumi\Backend\app\Models\Tag\Errors\InvalidTagShopError;
use Izumi\Backend\app\Shared\Errors\Error;

final class TagFactory extends Factory
{
    private static array $tagNames = [
        'plush', 'art-toy', 'vinil', 'boneco', 'boneca', 'colecionável',
        'limitada', 'chase', 'exclusivo', 'pop-mart', 'sonny-angel',
        'labubu', 'molly', 'dimoo', 'skullpanda', 'the-monsters',
        'hirari', 'pucky', 'crybaby', 'hacipupu', 'space-molly',
        'novo', 'usado', 'como-novo', 'bom', 'regular',
        'gem-mint', 'mint', 'near-mint', 'excellent', 'good',
        'glow', 'flocked', 'metallic', 'transparent', 'gold',
        'silver', 'holographic', 'glitter', 'anime', 'kawaii',
        'gothic', 'pastel', 'neon', 'vintage', 'raro', 'comum'
    ];

    private static array $usedNamesPerShop = [];

    public static function make(array $attributes = []): Tag
    {
        $shopId = $attributes['shop_id'] ?? self::faker()->uuid();

        // Get or initialize used names for this shop
        if (!isset(self::$usedNamesPerShop[$shopId])) {
            self::$usedNamesPerShop[$shopId] = [];
        }

        $name = $attributes['name'] ?? self::faker()->randomElement(self::$tagNames);
        $counter = 1;
        $originalName = $name;
        while (in_array(strtolower($name), self::$usedNamesPerShop[$shopId])) {
            $name = $originalName . '-' . $counter++;
        }
        self::$usedNamesPerShop[$shopId][] = strtolower($name);

        $tag = Tag::create([
            'shop' => $shopId,
            'name' => $name,
        ]);

        if (is_array($tag)) {
            $errors = array_map(fn (Error $e) => $e->message, $tag);
            throw new \RuntimeException('Failed to create Tag: ' . implode(', ', $errors));
        }

        return $tag;
    }

    /**
     * Create multiple unique tags for a shop.
     *
     * @return list<Tag>
     */
    public static function makeForShop(string $shopId, int $count = 5): array
    {
        $tags = [];
        for ($i = 0; $i < $count; $i++) {
            $tags[] = self::make(['shop_id' => $shopId]);
        }
        return $tags;
    }
}