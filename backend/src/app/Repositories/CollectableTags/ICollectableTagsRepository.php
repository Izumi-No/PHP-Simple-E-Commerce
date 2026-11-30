<?php

namespace Izumi\Backend\app\Repositories\CollectableTags;

use Izumi\Backend\app\Models\Tag\Tag;

interface ICollectableTagsRepository
{
    /** @return array<Tag> */
    public function findByCollectable(string $collectableId): array;

    /** @return array<Tag> */
    public function findByTag(string $tagId): array;

    public function attach(string $collectableId, string $tagId): void;

    public function detach(string $collectableId, string $tagId): void;

    public function detachAllFromCollectable(string $collectableId): void;
}