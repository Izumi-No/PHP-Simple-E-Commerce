<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\CollectableList\CollectableList;
use Izumi\Backend\app\Models\CollectableList\Errors\InvalidCollectableListNameError;
use Izumi\Backend\app\Models\CollectableList\Errors\InvalidCollectableListDescriptionError;
use Izumi\Backend\app\Models\CollectableList\Errors\InvalidCollectableListUserError;
use Izumi\Backend\app\Shared\Errors\Error;

final class CollectableListFactory extends Factory
{
    private static array $listTypes = ['wishlist', 'cart', 'collection', 'favorites', 'to-buy', 'owned'];
    private static array $listNames = [
        'Minha Wishlist', 'Carrinho', 'Minha Coleção', 'Favoritos',
        'Para Comprar', 'Já Tenho', 'Desejos de Natal', 'Lista de Aniversário',
        'Coleção Completa', 'Para Troca', 'Vistos Recentemente'
    ];

    public static function make(array $attributes = []): CollectableList
    {
        $userId = $attributes['user_id'] ?? self::faker()->uuid();
        $type = $attributes['type'] ?? self::faker()->randomElement(self::$listTypes);

        // For wishlist and cart, use fixed names
        if ($type === 'wishlist') {
            $name = 'Wishlist';
        } elseif ($type === 'cart') {
            $name = 'Carrinho';
        } else {
            $name = $attributes['name'] ?? self::faker()->randomElement(self::$listNames);
        }

        $description = $attributes['description'] ?? self::faker()->optional(0.7)->sentence(8);

        $list = CollectableList::create([
            'user_id' => $userId,
            'name' => $name,
            'description' => $description,
            'type' => $type,
        ]);

        if (is_array($list)) {
            $errors = array_map(fn (Error $e) => $e->message, $list);
            throw new \RuntimeException('Failed to create CollectableList: ' . implode(', ', $errors));
        }

        return $list;
    }

    /**
     * Create default lists for a user (wishlist + cart).
     *
     * @return list<CollectableList>
     */
    public static function makeDefaultsForUser(string $userId): array
    {
        return [
            self::make(['user_id' => $userId, 'type' => 'wishlist']),
            self::make(['user_id' => $userId, 'type' => 'cart']),
        ];
    }
}