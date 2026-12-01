<?php

namespace Izumi\Backend\app\Repositories\CollectableTags;

use Izumi\Backend\app\Models\Tag\Tag;
use Izumi\Backend\app\Models\Collectable\Collectable;

final class InMemoryCollectableTagsRepository implements ICollectableTagsRepository
{
    /** @var array<string, array<string, true>> */
    private array $relations = []; // collectable_id => [tag_id => true]

    /** @return array<Tag> */
    public function findByCollectable(string $collectableId): array
    {
        // This would need access to Tag repository - simplified for in-memory
        return [];
    }

    /** @return array<Collectable> */
    public function findByTag(string $tagId): array
    {
        // This would need access to Collectable repository - simplified for in-memory
        return [];
    }

    public function attach(string $collectableId, string $tagId): void
    {
        if (!isset($this->relations[$collectableId])) {
            $this->relations[$collectableId] = [];
        }
        $this->relations[$collectableId][$tagId] = true;
    }

    public function detach(string $collectableId, string $tagId): void
    {
        if (isset($this->relations[$collectableId])) {
            unset($this->relations[$collectableId][$tagId]);
        }
    }

    public function detachAllFromCollectable(string $collectableId): void
    {
        unset($this->relations[$collectableId]);
    }

    public function hasTag(string $collectableId, string $tagId): bool
    {
        return isset($this->relations[$collectableId][$tagId]);
    }
}