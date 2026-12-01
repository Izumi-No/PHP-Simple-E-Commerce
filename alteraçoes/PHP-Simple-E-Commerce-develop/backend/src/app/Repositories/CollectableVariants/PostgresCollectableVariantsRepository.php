<?php

namespace Izumi\Backend\app\Repositories\CollectableVariants;

use InvalidArgumentException;
use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;
use PDO;
use PDOException;
use RuntimeException;

final class PostgresCollectableVariantsRepository implements ICollectableVariantsRepository
{
    public function __construct(private PDO $pdo) {}

    public function save(CollectableVariant $data): CollectableVariant
    {
        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO collectable_variants ( collectable_id, name, condition, edition, grading, price_override, quantity, image_url ) VALUES ( :collectable_id, :name, :condition, :edition, :grading, :price_override, :quantity, :image_url ) RETURNING *",
            );
            $stmt->execute([
                ':collectable_id' => $data->collectable_id,
                ':name' => $data->name,
                ':condition' => $data->condition,
                ':edition' => $data->edition,
                ':grading' => $data->grading,
                ':price_override' => $data->price_override,
                ':quantity' => $data->quantity,
                ':image_url' => $data->image_url,
            ]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row === false) {
                throw new RuntimeException('Collectable variant was not returned after creation.');
            }
            return CollectableVariant::fromArray($row);
        } catch (PDOException $e) {
            throw new RuntimeException('Failed to create collectable variant: ' . $e->getMessage(), previous: $e);
        }
    }

    public function findById(string $id): ?CollectableVariant
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectable_variants WHERE id = :id AND deleted_at IS NULL",
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return CollectableVariant::fromArray($row);
    }

    /** @return array<CollectableVariant> */
    public function findByCollectable(string $collectableId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectable_variants WHERE collectable_id = :collectable_id AND deleted_at IS NULL ORDER BY created_at ASC",
        );
        $stmt->execute([':collectable_id' => $collectableId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): CollectableVariant => CollectableVariant::fromArray($row),
            $rows,
        );
    }

    public function update(string $id, array $data): void
    {
        $allowedFields = ['name', 'condition', 'edition', 'grading', 'price_override', 'quantity', 'image_url'];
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
            'UPDATE collectable_variants SET ' . implode(', ', $setClause) . ' WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute($params);
    }

    public function delete(string $id): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE collectable_variants SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute([':id' => $id]);
    }
}