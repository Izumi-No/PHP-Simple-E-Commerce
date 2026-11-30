<?php

namespace Izumi\Backend\app\Repositories\CollectableVariants;

use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;

interface ICollectableVariantsRepository
{
    public function save(CollectableVariant $data): CollectableVariant;

    public function findById(string $id): ?CollectableVariant;

    /** @return array<CollectableVariant> */
    public function findByCollectable(string $collectableId): array;

    public function update(string $id, array $data): void;

    public function delete(string $id): void;
}