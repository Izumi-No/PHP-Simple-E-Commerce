<?php

namespace Izumi\Backend\app\Repositories\CollectableVariants;

use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;

final class InMemoryCollectableVariantsRepository implements ICollectableVariantsRepository
{
    /** @var array<string, CollectableVariant> */
    private array $variants = [];

    public function save(CollectableVariant $data): CollectableVariant
    {
        $this->variants[$data->id] = $data;
        return $data;
    }

    public function findById(string $id): ?CollectableVariant
    {
        $variant = $this->variants[$id] ?? null;
        if ($variant !== null && $variant->deleted_at !== null) {
            return null;
        }
        return $variant;
    }

    /** @return array<CollectableVariant> */
    public function findByCollectable(string $collectableId): array
    {
        return array_values(array_filter($this->variants, fn(CollectableVariant $v) => $v->collectable_id === $collectableId && $v->deleted_at === null));
    }

    public function update(string $id, array $data): void
    {
        if (!isset($this->variants[$id])) {
            return;
        }
        $variant = $this->variants[$id];
        $allowedFields = ['name', 'condition', 'edition', 'grading', 'price_override', 'quantity', 'image_url'];
        foreach ($data as $key => $value) {
            if (in_array($key, $allowedFields, true)) {
                $variant->$key = $value;
            }
        }
        $variant->updated_at = date('Y-m-d H:i:s');
    }

    public function delete(string $id): void
    {
        if (isset($this->variants[$id])) {
            $this->variants[$id]->deleted_at = date('Y-m-d H:i:s');
        }
    }
}