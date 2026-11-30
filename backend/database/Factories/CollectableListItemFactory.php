<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\CollectableListItem\CollectableListItem;
use Izumi\Backend\app\Models\CollectableListItem\Errors\InvalidCollectableListItemQuantityError;
use Izumi\Backend\app\Models\CollectableListItem\Errors\InvalidCollectableListItemListError;
use Izumi\Backend\app\Models\CollectableListItem\Errors\InvalidCollectableListItemVariantError;
use Izumi\Backend\app\Shared\Errors\Error;

final class CollectableListItemFactory extends Factory
{
    private static array $notes = [
        'Quero muito esse!', 'Presente de aniversário', 'Comprar quando tiver desconto',
        'Edição limitada, garantir agora', 'Para completar a coleção',
        'Chase rara, vale a pena', 'Fofo demais para não ter',
        'Meu sonho de consumo', 'Trocar com amigo', 'Investimento'
    ];

    public static function make(array $attributes = []): CollectableListItem
    {
        $listId = $attributes['list_id'] ?? self::faker()->uuid();
        $collectableId = $attributes['collectable_id'] ?? self::faker()->uuid();
        $variantId = $attributes['variant_id'] ?? self::faker()->uuid();
        $quantity = $attributes['quantity'] ?? self::faker()->numberBetween(1, 3);
        $note = $attributes['note'] ?? self::faker()->optional(0.4)->randomElement(self::$notes);

        $item = CollectableListItem::create([
            'list_id' => $listId,
            'collectable_id' => $collectableId,
            'variant_id' => $variantId,
            'quantity' => $quantity,
            'note' => $note,
        ]);

        if (is_array($item)) {
            $errors = array_map(fn (Error $e) => $e->message, $item);
            throw new \RuntimeException('Failed to create CollectableListItem: ' . implode(', ', $errors));
        }

        return $item;
    }
}