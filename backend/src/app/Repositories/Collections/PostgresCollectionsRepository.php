<?php

namespace Izumi\Backend\app\Repositories\Collections;

use InvalidArgumentException;
use Izumi\Backend\app\Models\Collection\Collection;
use PDO;
use PDOException;
use RuntimeException;

final class PostgresCollectionsRepository implements ICollectionsRepository
{
    public function __construct(private PDO $pdo) {}

    public function save(Collection $data): Collection
    {
        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO collections ( name, description, image_url, franchise, release_date ) VALUES ( :name, :description, :image_url, :franchise, :release_date ) RETURNING *",
            );
            $stmt->execute([
                ':name' => $data->name,
                ':description' => $data->description,
                ':image_url' => $data->image_url,
                ':franchise' => $data->franchise,
                ':release_date' => $data->release_date,
            ]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row === false) {
                throw new RuntimeException('Collection was not returned after creation.');
            }
            return Collection::fromArray($row);
        } catch (PDOException $e) {
            throw new RuntimeException('Failed to create collection: ' . $e->getMessage(), previous: $e);
        }
    }

    public function findById(string $id): ?Collection
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collections WHERE id = :id AND deleted_at IS NULL",
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return Collection::fromArray($row);
    }

    /** @return array<Collection> */
    public function findAll(): array
    {
        $stmt = $this->pdo->query(
            "SELECT * FROM collections WHERE deleted_at IS NULL ORDER BY created_at DESC",
        );
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Collection => Collection::fromArray($row),
            $rows,
        );
    }

    /** @return array<Collection> */
    public function findByFranchise(string $franchise): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collections WHERE franchise = :franchise AND deleted_at IS NULL ORDER BY release_date DESC",
        );
        $stmt->execute([':franchise' => $franchise]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Collection => Collection::fromArray($row),
            $rows,
        );
    }

    public function update(string $id, array $data): void
    {
        $allowedFields = ['name', 'description', 'image_url', 'franchise', 'release_date'];
        $setClause = [];
        $params = [':id' => $id];
        foreach ($data as $key => $value) {
            if (!in_array($key, $allowedFields, true)) {
                continue;
            }
            $setClause[] = "$key = :$key";
            $params[":$key"] = $value;
        }
        if ($setClause === []) {
            throw new InvalidArgumentException('No valid fields to update.');
        }
        $setClause[] = 'updated_at = CURRENT_TIMESTAMP';
        $stmt = $this->pdo->prepare(
            'UPDATE collections SET ' . implode(', ', $setClause) . ' WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute($params);
    }

    public function delete(string $id): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE collections SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute([':id' => $id]);
    }
}