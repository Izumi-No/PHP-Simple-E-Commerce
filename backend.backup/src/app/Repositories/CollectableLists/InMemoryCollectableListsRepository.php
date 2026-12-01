<?php

namespace Izumi\Backend\app\Repositories\CollectableLists;

use Izumi\Backend\app\Models\CollectableList\CollectableList;

final class InMemoryCollectableListsRepository implements ICollectableListsRepository
{
    /** @var array<string, CollectableList> */
    private array $lists = [];

    public function save(CollectableList $data): CollectableList
    {
        $this->lists[$data->id] = $data;
        return $data;
    }

    public function findById(string $id): ?CollectableList
    {
        $list = $this->lists[$id] ?? null;
        if ($list !== null && $list->deleted_at !== null) {
            return null;
        }
        return $list;
    }

    public function findByUserAndType(string $userId, string $type): ?CollectableList
    {
        foreach ($this->lists as $list) {
            if ($list->user_id === $userId && $list->type === $type && $list->deleted_at === null) {
                return $list;
            }
        }
        return null;
    }

    /** @return array<CollectableList> */
    public function findByUser(string $userId): array
    {
        return array_values(array_filter($this->lists, fn(CollectableList $l) => $l->user_id === $userId && $l->deleted_at === null));
    }

    public function delete(string $id): void
    {
        if (isset($this->lists[$id])) {
            $this->lists[$id]->deleted_at = date('Y-m-d H:i:s');
        }
    }
}