<?php

namespace Izumi\Backend\app\Repositories\CollectableLists;

use Izumi\Backend\app\Models\CollectableList\CollectableList;
use PDO;
use PDOException;
use RuntimeException;

final class PostgresCollectableListsRepository implements ICollectableListsRepository
{
    public function __construct(private PDO $pdo) {}

    public function save(CollectableList $data): CollectableList
    {
        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO collectable_lists ( user_id, type ) VALUES ( :user_id, :type ) RETURNING *",
            );
            $stmt->execute([
                ':user_id' => $data->user_id,
                ':type' => $data->type,
            ]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row === false) {
                throw new RuntimeException('Collectable list was not returned after creation.');
            }
            return CollectableList::fromArray($row);
        } catch (PDOException $e) {
            throw new RuntimeException('Failed to create collectable list: ' . $e->getMessage(), previous: $e);
        }
    }

    public function findById(string $id): ?CollectableList
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectable_lists WHERE id = :id AND deleted_at IS NULL",
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return CollectableList::fromArray($row);
    }

    public function findByUserAndType(string $userId, string $type): ?CollectableList
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectable_lists WHERE user_id = :user_id AND type = :type AND deleted_at IS NULL",
        );
        $stmt->execute([':user_id' => $userId, ':type' => $type]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return CollectableList::fromArray($row);
    }

    /** @return array<CollectableList> */
    public function findByUser(string $userId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectable_lists WHERE user_id = :user_id AND deleted_at IS NULL",
        );
        $stmt->execute([':user_id' => $userId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): CollectableList => CollectableList::fromArray($row),
            $rows,
        );
    }

    public function delete(string $id): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE collectable_lists SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute([':id' => $id]);
    }
}