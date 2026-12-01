<?php

namespace Izumi\Backend\app\Repositories\Collectables;

use Izumi\Backend\app\Models\Collectable\Collectable;

final class InMemoryCollectablesRepository implements ICollectablesRepository
{
    /** @var array<string, Collectable> */
    private array $collectables = [];

    public function save(Collectable $data): Collectable
    {
        $this->collectables[$data->id] = $data;
        return $data;
    }

    public function findById(string $id): ?Collectable
    {
        $collectable = $this->collectables[$id] ?? null;
        if ($collectable !== null && $collectable->deleted_at !== null) {
            return null;
        }
        return $collectable;
    }

    /** @return array<Collectable> */
    public function findAll(): array
    {
        return array_values(array_filter($this->collectables, fn(Collectable $c) => $c->deleted_at === null));
    }

    /** @return array<Collectable> */
    public function findByShop(string $shopId): array
    {
        return array_values(array_filter($this->collectables, fn(Collectable $c) => $c->shop_id === $shopId && $c->deleted_at === null));
    }

    /** @return array<Collectable> */
    public function findByCollection(string $collectionId): array
    {
        return array_values(array_filter($this->collectables, fn(Collectable $c) => $c->collection_id === $collectionId && $c->deleted_at === null));
    }

    /** @return array<Collectable> */
    public function search(string $query): array
    {
        $query = strtolower($query);
        return array_values(array_filter($this->collectables, function (Collectable $c) use ($query) {
            if ($c->deleted_at !== null) return false;
            return stripos($c->name, $query) !== false || stripos($c->description, $query) !== false;
        }));
    }

    public function update(string $id, array $data): void
    {
        if (!isset($this->collectables[$id])) {
            return;
        }
        $collectable = $this->collectables[$id];
        $allowedFields = ['shop_id', 'collection_id', 'name', 'description', 'images', 'price'];
        foreach ($data as $key => $value) {
            if (in_array($key, $allowedFields, true)) {
                $collectable->$key = $value;
            }
        }
        $collectable->updated_at = date('Y-m-d H:i:s');
    }

    public function delete(string $id): void
    {
        if (isset($this->collectables[$id])) {
            $this->collectables[$id]->deleted_at = date('Y-m-d H:i:s');
        }
    }
}