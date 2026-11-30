<?php

namespace Izumi\Backend\app\Repositories\Impressions;

use Izumi\Backend\app\Models\Impression\Impression;

interface IImpressionsRepository
{
    public function save(Impression $data): Impression;

    public function findById(string $id): ?Impression;

    /** @return array<Impression> */
    public function findByCollectable(string $collectableId): array;

    /** @return array<Impression> */
    public function findByUser(string $userId): array;

    /** @return array<Impression> */
    public function findRecent(int $limit = 3): array;

    public function findByUserAndCollectable(string $userId, string $collectableId): ?Impression;

    public function update(string $id, array $data): void;

    public function delete(string $id): void;
}