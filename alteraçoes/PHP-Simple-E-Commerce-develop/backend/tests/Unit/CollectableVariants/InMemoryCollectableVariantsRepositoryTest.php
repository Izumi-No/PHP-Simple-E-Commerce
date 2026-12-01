<?php
declare(strict_types=1);
namespace Tests\Unit\CollectableVariants;

use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;
use Izumi\Backend\app\Repositories\CollectableVariants\InMemoryCollectableVariantsRepository;
use PHPUnit\Framework\TestCase;

class InMemoryCollectableVariantsRepositoryTest extends TestCase
{
    private InMemoryCollectableVariantsRepository $repository;

    public function setUp(): void
    {
        $this->repository = new InMemoryCollectableVariantsRepository();
    }

    public function testSaveAndFindById(): void
    {
        $variant = CollectableVariant::create([
            'collectable_id' => '550e8400-e29b-41d4-a716-446655440000',
            'name' => 'Test Variant',
            'condition' => 'Mint',
            'quantity' => 1,
        ]);
        $this->assertInstanceOf(CollectableVariant::class, $variant);

        $saved = $this->repository->save($variant);
        $this->assertSame($variant, $saved);

        $found = $this->repository->findById($variant->id);
        $this->assertInstanceOf(CollectableVariant::class, $found);
        $this->assertEquals($variant->id, $found->id);
    }

    public function testFindByCollectable(): void
    {
        $collectableId = '550e8400-e29b-41d4-a716-446655440000';
        $otherCollectableId = '550e8400-e29b-41d4-a716-446655440001';

        $v1 = CollectableVariant::create(['collectable_id' => $collectableId, 'name' => 'V1', 'condition' => 'Mint', 'quantity' => 1]);
        $v2 = CollectableVariant::create(['collectable_id' => $collectableId, 'name' => 'V2', 'condition' => 'Near Mint', 'quantity' => 2]);
        $v3 = CollectableVariant::create(['collectable_id' => $otherCollectableId, 'name' => 'V3', 'condition' => 'Mint', 'quantity' => 1]);
        $this->assertInstanceOf(CollectableVariant::class, $v1);
        $this->assertInstanceOf(CollectableVariant::class, $v2);
        $this->assertInstanceOf(CollectableVariant::class, $v3);

        $this->repository->save($v1);
        $this->repository->save($v2);
        $this->repository->save($v3);

        $variants = $this->repository->findByCollectable($collectableId);
        $this->assertCount(2, $variants);
    }

    public function testUpdate(): void
    {
        $variant = CollectableVariant::create(['collectable_id' => 'c1', 'name' => 'Original', 'condition' => 'Mint', 'quantity' => 1]);
        $this->assertInstanceOf(CollectableVariant::class, $variant);

        $this->repository->save($variant);

        $this->repository->update($variant->id, ['name' => 'Updated', 'quantity' => 5]);

        $updated = $this->repository->findById($variant->id);
        $this->assertInstanceOf(CollectableVariant::class, $updated);
        $this->assertEquals('Updated', $updated->name);
        $this->assertEquals(5, $updated->quantity);
    }

    public function testDelete(): void
    {
        $variant = CollectableVariant::create(['collectable_id' => 'c1', 'name' => 'To Delete', 'condition' => 'Mint', 'quantity' => 1]);
        $this->assertInstanceOf(CollectableVariant::class, $variant);

        $this->repository->save($variant);
        $this->repository->delete($variant->id);

        $found = $this->repository->findById($variant->id);
        $this->assertNull($found);
    }
}