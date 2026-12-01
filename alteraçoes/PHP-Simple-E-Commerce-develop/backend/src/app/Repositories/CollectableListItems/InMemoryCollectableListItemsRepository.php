<?php

namespace Izumi\Backend\app\Repositories\CollectableListItems;

use Izumi\Backend\app\Models\CollectableListItem\CollectableListItem;

final class InMemoryCollectableListItemsRepository implements ICollectableListItemsRepository
{
    /** @var array<string, CollectableListItem> */
    private array $items = [];

    public function save(CollectableListItem $data): CollectableListItem
    {
        $this->items[$data->id] = $data;
        return $data;
    }

    public function findById(string $id): ?CollectableListItem
    {
        $item = $this->items[$id] ?? null;
        if ($item !== null && $item->deleted_at !== null) {
            return null;
        }
        return $item;
    }

    /** @return array<CollectableListItem> */
    public function findByList(string $listId): array
    {
        return array_values(array_filter($this->items, fn(CollectableListItem $i) => $i->list_id === $listId && $i->deleted_at === null));
    }

    public function findByListAndCollectableAndVariant(string $listId, string $collectableId, ?string $variantId): ?CollectableListItem
    {
        foreach ($this->items as $item) {
            if ($item->list_id === $listId && $item->collectable_id === $collectableId && $item->variant_id === $variantId && $item->deleted_at === null) {
                return $item;
            }
        }
        return null;
    }

    public function update(string $id, array $data): void
    {
        if (!isset($this->items[$id])) {
            return;
        }
        $item = $this->items[$id];
        $allowedFields = ['quantity', 'variant_id'];
        foreach ($data as $key => $value) {
            if (in_array($key, $allowedFields, true)) {
                $item->$key = $value;
            }
        }
        $item->updated_at = date('Y-m-d H:i:s');
    }

    public function delete(string $id): void
    {
        if (isset($this->items[$id])) {
            $this->items[$id]->deleted_at = date('Y-m-d H:i:s');
        }
    }
}