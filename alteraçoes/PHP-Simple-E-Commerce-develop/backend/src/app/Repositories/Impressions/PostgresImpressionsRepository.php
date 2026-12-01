<?php

namespace Izumi\Backend\app\Repositories\Impressions;

use InvalidArgumentException;
use Izumi\Backend\app\Models\Impression\Impression;
use PDO;
use PDOException;
use RuntimeException;

final class PostgresImpressionsRepository implements IImpressionsRepository
{
    public function __construct(private PDO $pdo) {}

    public function save(Impression $data): Impression
    {
        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO impressions ( user_id, collectable_id, rating, content, images ) VALUES ( :user_id, :collectable_id, :rating, :content, :images ) RETURNING *",
            );
            $stmt->execute([
                ':user_id' => $data->user_id,
                ':collectable_id' => $data->collectable_id,
                ':rating' => $data->rating,
                ':content' => $data->content,
                ':images' => json_encode($data->images),
            ]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row === false) {
                throw new RuntimeException('Impression was not returned after creation.');
            }
            return Impression::fromArray($row);
        } catch (PDOException $e) {
            throw new RuntimeException('Failed to create impression: ' . $e->getMessage(), previous: $e);
        }
    }

    public function findById(string $id): ?Impression
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM impressions WHERE id = :id AND deleted_at IS NULL",
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return Impression::fromArray($row);
    }

    /** @return array<Impression> */
    public function findByCollectable(string $collectableId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM impressions WHERE collectable_id = :collectable_id AND deleted_at IS NULL ORDER BY created_at DESC",
        );
        $stmt->execute([':collectable_id' => $collectableId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Impression => Impression::fromArray($row),
            $rows,
        );
    }

    /** @return array<Impression> */
    public function findByUser(string $userId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM impressions WHERE user_id = :user_id AND deleted_at IS NULL ORDER BY created_at DESC",
        );
        $stmt->execute([':user_id' => $userId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Impression => Impression::fromArray($row),
            $rows,
        );
    }

    /** @return array<Impression> */
    public function findRecent(int $limit = 3): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM impressions WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT :limit",
        );
        $stmt->bindValue(':limit', max(1, $limit), PDO::PARAM_INT);
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Impression => Impression::fromArray($row),
            $rows,
        );
    }

    public function findByUserAndCollectable(string $userId, string $collectableId): ?Impression
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM impressions WHERE user_id = :user_id AND collectable_id = :collectable_id AND deleted_at IS NULL",
        );
        $stmt->execute([':user_id' => $userId, ':collectable_id' => $collectableId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return Impression::fromArray($row);
    }

    public function update(string $id, array $data): void
    {
        $allowedFields = ['rating', 'content', 'images'];
        $setClause = [];
        $params = [':id' => $id];
        foreach ($data as $key => $value) {
            if (!in_array($key, $allowedFields, true)) {
                continue;
            }
            $setClause[] = "$key = :$key";
            $params[":$key"] = $key === 'images' ? json_encode($value) : $value;
        }
        if ($setClause === []) {
            throw new InvalidArgumentException('No valid fields to update.');
        }
        $setClause[] = 'updated_at = CURRENT_TIMESTAMP';
        $stmt = $this->pdo->prepare(
            'UPDATE impressions SET ' . implode(', ', $setClause) . ' WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute($params);
    }

    public function delete(string $id): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE impressions SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute([':id' => $id]);
    }
}