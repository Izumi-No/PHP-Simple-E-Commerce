<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidCollectableVariantNameError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidCollectableVariantConditionError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidCollectableVariantEditionError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidCollectableVariantGradingError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidCollectableVariantPriceOverrideError;
use Izumi\Backend\app\Models\CollectableVariant\Errors\InvalidCollectableVariantQuantityError;
use Izumi\Backend\app\Shared\Errors\Error;

final class CollectableVariantFactory extends Factory
{
    private static array $variantNames = [
        'Normal', 'Chase', 'Special Edition', 'Limited Edition', 'Exclusive',
        'Glow in the Dark', 'Flocked', 'Metallic', 'Transparent', 'Gold',
        'Silver', 'Rose Gold', 'Black Light', 'Holographic', 'Glitter'
    ];

    private static array $conditions = ['Mint', 'Near Mint', 'Excellent', 'Good', 'Light Played', 'Played', 'Poor'];
    private static array $editions = ['standard', 'chase', 'limited', 'exclusive'];
    private static array $gradings = ['gem_mint', 'mint', 'near_mint', 'excellent', 'good'];

    public static function make(array $attributes = []): CollectableVariant
    {
        $collectableId = $attributes['collectable_id'] ?? self::faker()->uuid();

        $name = $attributes['name'] ?? self::faker()->randomElement(self::$variantNames);
        $condition = $attributes['condition'] ?? self::faker()->randomElement(self::$conditions);
        $edition = $attributes['edition'] ?? self::faker()->randomElement(self::$editions);
        $grading = $attributes['grading'] ?? (self::faker()->boolean(30) ? self::faker()->randomElement(self::$gradings) : null);
        $priceOverride = $attributes['price_override'] ?? (self::faker()->boolean(20) ? self::faker()->randomFloat(2, 49.90, 2999.90) : null);
        $quantity = $attributes['quantity'] ?? self::faker()->numberBetween(0, 10);
        $imageUrl = $attributes['image_url'] ?? (self::faker()->boolean(50) ? 'https://picsum.photos/seed/' . self::faker()->uuid() . '/400/400.jpg' : null);

        $variant = CollectableVariant::create([
            'collectable_id' => $collectableId,
            'name' => $name,
            'condition' => $condition,
            'edition' => $edition,
            'grading' => $grading,
            'price_override' => $priceOverride,
            'quantity' => $quantity,
            'image_url' => $imageUrl,
        ]);

        if (is_array($variant)) {
            $errors = array_map(fn (Error $e) => $e->message, $variant);
            throw new \RuntimeException('Failed to create CollectableVariant: ' . implode(', ', $errors));
        }

        return $variant;
    }

    /**
     * Create multiple variants for a collectable (ensuring at least one 'Normal' variant).
     *
     * @return list<CollectableVariant>
     */
    public static function makeForCollectable(string $collectableId, int $count = 3): array
    {
        $variants = [];

        // Always create a "Normal" variant first
        $variants[] = self::make([
            'collectable_id' => $collectableId,
            'name' => 'Normal',
            'condition' => 'Mint',
            'edition' => 'standard',
            'quantity' => self::faker()->numberBetween(1, 10),
        ]);

        // Create remaining variants
        for ($i = 1; $i < $count; $i++) {
            $variants[] = self::make([
                'collectable_id' => $collectableId,
            ]);
        }

        return $variants;
    }
}