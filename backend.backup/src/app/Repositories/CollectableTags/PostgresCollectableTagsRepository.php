<?php

namespace Izumi\Backend\app\Repositories\CollectableTags;

use Izumi\Backend\app\Models\Tag\Tag;
use PDO;
use PDOException;
use RuntimeException;

final class PostgresCollectableTagsRepository implements ICollectableTagsRepository
{
    public function __construct(private PDO $pdo) {}

    /** @return array<Tag> */
    public function findByCollectable(string $collectableId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT t.* FROM tags t
             INNER JOIN collectable_tags ct ON t.id = ct.tag_id
             WHERE ct.collectable_id = :collectable_id AND t.deleted_at IS NULL
             ORDER BY t.name",
        );
        $stmt->execute([':collectable_id' => $collectableId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Tag => Tag::fromArray($row),
            $rows,
        );
    }

    /** @return array<Tag> */
    public function findByTag(string $tagId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT c.* FROM collectables c
             INNER JOIN collectable_tags ct ON c.id = ct.collectable_id
             WHERE ct.tag_id = :tag_id AND c.deleted_at IS NULL
             ORDER BY c.name",
        );
        $stmt->execute([':tag_id' => $tagId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): \Izumi\Backend\app\Models\Collectable\Collectable => \Izumi\Backend\app\Models\Collectable\Collectable::fromArray($row),
            $rows,
        );
    }

    public function attach(string $collectableId, string $tagId): void
    {
        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO collectable_tags (collectable_id, tag_id) VALUES (:collectable_id, :tag_id)
                 ON CONFLICT (collectable_id, tag_id) DO NOTHING",
            );
            $stmt->execute([
                ':collectable_id' => $collectableId,
                ':tag_id' => $tagId,
            ]);
        } catch (PDOException $e) {
            throw new RuntimeException('Failed to attach tag to collectable: ' . $e->getMessage(), previous: $e);
        }
    }

    public function detach(string $collectableId, string $tagId): void
    {
        $stmt = $this->pdo->prepare(
            "DELETE FROM collectable_tags WHERE collectable_id = :collectable_id AND tag_id = :tag_id",
        );
        $stmt->execute([
            ':collectable_id' => $collectableId,
            ':tag_id' => $tagId,
        ]);
    }

    public function detachAllFromCollectable(string $collectableId): void
    {
        $stmt = $this->pdo->prepare(
            "DELETE FROM collectable_tags WHERE collectable_id = :collectable_id",
        );
        $stmt->execute([':collectable_id' => $collectableId]);
    }
}