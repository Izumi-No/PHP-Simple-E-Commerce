<?php

namespace Izumi\Backend\app\Repositories\Collectables;

use Izumi\Backend\app\Models\Collectable\Collectable;

interface ICollectablesRepository
{
    public function save(Collectable $data): Collectable;

    public function findById(string $id): ?Collectable;

    /** @return array<Collectable> */
    public function findAll(): array;

    /** @return array<Collectable> */
    public function findByShop(string $shopId): array;

    /** @return array<Collectable> */
    public function findByCollection(string $collectionId): array;

    /** @return array<Collectable> */
    public function search(string $query): array;

    public function update(string $id, array $data): void;

    public function delete(string $id): void;
}