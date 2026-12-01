<?php

namespace Izumi\Backend\app\Repositories\CollectableLists;

use Izumi\Backend\app\Models\CollectableList\CollectableList;

interface ICollectableListsRepository
{
    public function save(CollectableList $data): CollectableList;

    public function findById(string $id): ?CollectableList;

    public function findByUserAndType(string $userId, string $type): ?CollectableList;

    /** @return array<CollectableList> */
    public function findByUser(string $userId): array;

    public function delete(string $id): void;
}