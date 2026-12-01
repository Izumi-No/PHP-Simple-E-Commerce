<?php

namespace Izumi\Backend\app\Repositories\Collections;

use Izumi\Backend\app\Models\Collection\Collection;

final class InMemoryCollectionsRepository implements ICollectionsRepository
{
    /** @var array<string, Collection> */
    private array $collections = [];

    public function save(Collection $data): Collection
    {
        $this->collections[$data->id] = $data;
        return $data;
    }

    public function findById(string $id): ?Collection
    {
        $collection = $this->collections[$id] ?? null;
        if ($collection !== null && $collection->deleted_at !== null) {
            return null;
        }
        return $collection;
    }

    /** @return array<Collection> */
    public function findAll(): array
    {
        return array_values(array_filter($this->collections, fn(Collection $c) => $c->deleted_at === null));
    }

    /** @return array<Collection> */
    public function findByFranchise(string $franchise): array
    {
        return array_values(array_filter($this->collections, fn(Collection $c) => $c->franchise === $franchise && $c->deleted_at === null));
    }

    public function update(string $id, array $data): void
    {
        if (!isset($this->collections[$id])) {
            return;
        }
        $collection = $this->collections[$id];
        $allowedFields = ['name', 'description', 'image_url', 'franchise', 'release_date'];
        foreach ($data as $key => $value) {
            if (in_array($key, $allowedFields, true)) {
                $collection->$key = $value;
            }
        }
        $collection->updated_at = date('Y-m-d H:i:s');
    }

    public function delete(string $id): void
    {
        if (isset($this->collections[$id])) {
            $this->collections[$id]->deleted_at = date('Y-m-d H:i:s');
        }
    }
}