<?php

namespace Izumi\Backend\app\Repositories\CollectableListItems;

use Izumi\Backend\app\Models\CollectableListItem\CollectableListItem;

interface ICollectableListItemsRepository
{
    public function save(CollectableListItem $data): CollectableListItem;

    public function findById(string $id): ?CollectableListItem;

    /** @return array<CollectableListItem> */
    public function findByList(string $listId): array;

    public function findByListAndCollectableAndVariant(string $listId, string $collectableId, ?string $variantId): ?CollectableListItem;

    public function update(string $id, array $data): void;

    public function delete(string $id): void;
}