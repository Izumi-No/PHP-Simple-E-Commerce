<?php

namespace Izumi\Backend\app\Repositories\Impressions;

use Izumi\Backend\app\Models\Impression\Impression;

final class InMemoryImpressionsRepository implements IImpressionsRepository
{
    /** @var array<string, Impression> */
    private array $impressions = [];

    public function save(Impression $data): Impression
    {
        $this->impressions[$data->id] = $data;
        return $data;
    }

    public function findById(string $id): ?Impression
    {
        $impression = $this->impressions[$id] ?? null;
        if ($impression !== null && $impression->deleted_at !== null) {
            return null;
        }
        return $impression;
    }

    /** @return array<Impression> */
    public function findByCollectable(string $collectableId): array
    {
        return array_values(array_filter($this->impressions, fn(Impression $i) => $i->collectable_id === $collectableId && $i->deleted_at === null));
    }

    /** @return array<Impression> */
    public function findByUser(string $userId): array
    {
        return array_values(array_filter($this->impressions, fn(Impression $i) => $i->user_id === $userId && $i->deleted_at === null));
    }

    /** @return array<Impression> */
    public function findRecent(int $limit = 3): array
    {
        $impressions = array_values(array_filter(
            $this->impressions,
            fn(Impression $i) => $i->deleted_at === null,
        ));

        return array_slice(array_reverse($impressions), 0, max(1, $limit));
    }

    public function findByUserAndCollectable(string $userId, string $collectableId): ?Impression
    {
        foreach ($this->impressions as $impression) {
            if ($impression->user_id === $userId && $impression->collectable_id === $collectableId && $impression->deleted_at === null) {
                return $impression;
            }
        }
        return null;
    }

    public function update(string $id, array $data): void
    {
        if (!isset($this->impressions[$id])) {
            return;
        }
        $impression = $this->impressions[$id];
        $allowedFields = ['rating', 'content', 'images'];
        foreach ($data as $key => $value) {
            if (in_array($key, $allowedFields, true)) {
                $impression->$key = $value;
            }
        }
        $impression->updated_at = date('Y-m-d H:i:s');
    }

    public function delete(string $id): void
    {
        if (isset($this->impressions[$id])) {
            $this->impressions[$id]->deleted_at = date('Y-m-d H:i:s');
        }
    }
}