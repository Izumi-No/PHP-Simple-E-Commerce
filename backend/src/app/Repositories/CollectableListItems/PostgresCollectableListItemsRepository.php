<?php

namespace Izumi\Backend\app\Repositories\CollectableListItems;

use InvalidArgumentException;
use Izumi\Backend\app\Models\CollectableListItem\CollectableListItem;
use PDO;
use PDOException;
use RuntimeException;

final class PostgresCollectableListItemsRepository implements ICollectableListItemsRepository
{
    public function __construct(private PDO $pdo) {}

    public function save(CollectableListItem $data): CollectableListItem
    {
        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO collectable_list_items ( list_id, collectable_id, variant_id, quantity ) VALUES ( :list_id, :collectable_id, :variant_id, :quantity ) RETURNING *",
            );
            $stmt->execute([
                ':list_id' => $data->list_id,
                ':collectable_id' => $data->collectable_id,
                ':variant_id' => $data->variant_id,
                ':quantity' => $data->quantity,
            ]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row === false) {
                throw new RuntimeException('Collectable list item was not returned after creation.');
            }
            return CollectableListItem::fromArray($row);
        } catch (PDOException $e) {
            throw new RuntimeException('Failed to create collectable list item: ' . $e->getMessage(), previous: $e);
        }
    }

    public function findById(string $id): ?CollectableListItem
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectable_list_items WHERE id = :id AND deleted_at IS NULL",
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return CollectableListItem::fromArray($row);
    }

    /** @return array<CollectableListItem> */
    public function findByList(string $listId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectable_list_items WHERE list_id = :list_id AND deleted_at IS NULL ORDER BY created_at ASC",
        );
        $stmt->execute([':list_id' => $listId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): CollectableListItem => CollectableListItem::fromArray($row),
            $rows,
        );
    }

    public function findByListAndCollectableAndVariant(string $listId, string $collectableId, ?string $variantId): ?CollectableListItem
    {
        if ($variantId !== null) {
            $stmt = $this->pdo->prepare(
                "SELECT * FROM collectable_list_items WHERE list_id = :list_id AND collectable_id = :collectable_id AND variant_id = :variant_id AND deleted_at IS NULL",
            );
            $stmt->execute([':list_id' => $listId, ':collectable_id' => $collectableId, ':variant_id' => $variantId]);
        } else {
            $stmt = $this->pdo->prepare(
                "SELECT * FROM collectable_list_items WHERE list_id = :list_id AND collectable_id = :collectable_id AND variant_id IS NULL AND deleted_at IS NULL",
            );
            $stmt->execute([':list_id' => $listId, ':collectable_id' => $collectableId]);
        }
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return CollectableListItem::fromArray($row);
    }

    public function update(string $id, array $data): void
    {
        $allowedFields = ['quantity', 'variant_id'];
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
            'UPDATE collectable_list_items SET ' . implode(', ', $setClause) . ' WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute($params);
    }

    public function delete(string $id): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE collectable_list_items SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute([':id' => $id]);
    }
}