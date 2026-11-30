<?php

namespace Izumi\Backend\app\Repositories\Collections;

use Izumi\Backend\app\Models\Collection\Collection;

interface ICollectionsRepository
{
    public function save(Collection $data): Collection;

    public function findById(string $id): ?Collection;

    /** @return array<Collection> */
    public function findAll(): array;

    /** @return array<Collection> */
    public function findByFranchise(string $franchise): array;

    public function update(string $id, array $data): void;

    public function delete(string $id): void;
}