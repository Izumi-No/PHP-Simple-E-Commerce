<?php

namespace Izumi\Backend\app\Repositories\Collectables;

use InvalidArgumentException;
use Izumi\Backend\app\Models\Collectable\Collectable;
use PDO;
use PDOException;
use RuntimeException;

final class PostgresCollectablesRepository implements ICollectablesRepository
{
    public function __construct(private PDO $pdo) {}

    public function save(Collectable $data): Collectable
    {
        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO collectables ( shop_id, collection_id, name, description, images, price ) VALUES ( :shop_id, :collection_id, :name, :description, :images, :price ) RETURNING *",
            );
            $stmt->execute([
                ':shop_id' => $data->shop_id,
                ':collection_id' => $data->collection_id,
                ':name' => $data->name,
                ':description' => $data->description,
                ':images' => json_encode($data->images),
                ':price' => $data->price,
            ]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row === false) {
                throw new RuntimeException('Collectable was not returned after creation.');
            }
            return Collectable::fromArray($row);
        } catch (PDOException $e) {
            throw new RuntimeException('Failed to create collectable: ' . $e->getMessage(), previous: $e);
        }
    }

    public function findById(string $id): ?Collectable
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectables WHERE id = :id AND deleted_at IS NULL",
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return Collectable::fromArray($row);
    }

    /** @return array<Collectable> */
    public function findAll(): array
    {
        $stmt = $this->pdo->query(
            "SELECT * FROM collectables WHERE deleted_at IS NULL ORDER BY created_at DESC",
        );
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Collectable => Collectable::fromArray($row),
            $rows,
        );
    }

    /** @return array<Collectable> */
    public function findByShop(string $shopId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectables WHERE shop_id = :shop_id AND deleted_at IS NULL ORDER BY created_at DESC",
        );
        $stmt->execute([':shop_id' => $shopId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Collectable => Collectable::fromArray($row),
            $rows,
        );
    }

    /** @return array<Collectable> */
    public function findByCollection(string $collectionId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectables WHERE collection_id = :collection_id AND deleted_at IS NULL ORDER BY created_at DESC",
        );
        $stmt->execute([':collection_id' => $collectionId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Collectable => Collectable::fromArray($row),
            $rows,
        );
    }

    /** @return array<Collectable> */
    public function search(string $query): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM collectables WHERE (name ILIKE :query OR description ILIKE :query) AND deleted_at IS NULL ORDER BY created_at DESC",
        );
        $searchTerm = "%$query%";
        $stmt->execute([':query' => $searchTerm]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Collectable => Collectable::fromArray($row),
            $rows,
        );
    }

    public function update(string $id, array $data): void
    {
        $allowedFields = ['shop_id', 'collection_id', 'name', 'description', 'images', 'price'];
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
            'UPDATE collectables SET ' . implode(', ', $setClause) . ' WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute($params);
    }

    public function delete(string $id): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE collectables SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute([':id' => $id]);
    }
}