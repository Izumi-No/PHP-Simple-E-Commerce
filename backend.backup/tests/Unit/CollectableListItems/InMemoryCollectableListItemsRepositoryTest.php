<?php
declare(strict_types=1);
namespace Tests\Unit\CollectableListItems;

use Izumi\Backend\app\Models\CollectableListItem\CollectableListItem;
use Izumi\Backend\app\Repositories\CollectableListItems\InMemoryCollectableListItemsRepository;
use PHPUnit\Framework\TestCase;

class InMemoryCollectableListItemsRepositoryTest extends TestCase
{
    private InMemoryCollectableListItemsRepository $repository;

    public function setUp(): void
    {
        $this->repository = new InMemoryCollectableListItemsRepository();
    }

    public function testSaveAndFindById(): void
    {
        $item = CollectableListItem::create([
            'list_id' => '550e8400-e29b-41d4-a716-446655440000',
            'collectable_id' => '550e8400-e29b-41d4-a716-446655440001',
            'quantity' => 2,
        ]);
        $this->assertInstanceOf(CollectableListItem::class, $item);

        $saved = $this->repository->save($item);
        $this->assertSame($item, $saved);

        $found = $this->repository->findById($item->id);
        $this->assertInstanceOf(CollectableListItem::class, $found);
        $this->assertEquals($item->id, $found->id);
    }

    public function testFindByList(): void
    {
        $listId = '550e8400-e29b-41d4-a716-446655440000';
        $otherListId = '550e8400-e29b-41d4-a716-446655440001';

        $item1 = CollectableListItem::create(['list_id' => $listId, 'collectable_id' => 'c1', 'quantity' => 1]);
        $item2 = CollectableListItem::create(['list_id' => $listId, 'collectable_id' => 'c2', 'quantity' => 2]);
        $item3 = CollectableListItem::create(['list_id' => $otherListId, 'collectable_id' => 'c3', 'quantity' => 1]);
        $this->assertInstanceOf(CollectableListItem::class, $item1);
        $this->assertInstanceOf(CollectableListItem::class, $item2);
        $this->assertInstanceOf(CollectableListItem::class, $item3);

        $this->repository->save($item1);
        $this->repository->save($item2);
        $this->repository->save($item3);

        $items = $this->repository->findByList($listId);
        $this->assertCount(2, $items);
    }

    public function testFindByListAndCollectableAndVariant(): void
    {
        $listId = '550e8400-e29b-41d4-a716-446655440000';
        $collectableId = '550e8400-e29b-41d4-a716-446655440001';
        $variantId = '550e8400-e29b-41d4-a716-446655440002';

        $item1 = CollectableListItem::create(['list_id' => $listId, 'collectable_id' => $collectableId, 'variant_id' => $variantId, 'quantity' => 1]);
        $item2 = CollectableListItem::create(['list_id' => $listId, 'collectable_id' => $collectableId, 'quantity' => 2]); // no variant
        $this->assertInstanceOf(CollectableListItem::class, $item1);
        $this->assertInstanceOf(CollectableListItem::class, $item2);

        $this->repository->save($item1);
        $this->repository->save($item2);

        $foundWithVariant = $this->repository->findByListAndCollectableAndVariant($listId, $collectableId, $variantId);
        $this->assertInstanceOf(CollectableListItem::class, $foundWithVariant);
        $this->assertEquals($item1->id, $foundWithVariant->id);

        $foundWithoutVariant = $this->repository->findByListAndCollectableAndVariant($listId, $collectableId, null);
        $this->assertInstanceOf(CollectableListItem::class, $foundWithoutVariant);
        $this->assertEquals($item2->id, $foundWithoutVariant->id);
    }

    public function testUpdate(): void
    {
        $item = CollectableListItem::create(['list_id' => 'l1', 'collectable_id' => 'c1', 'quantity' => 1]);
        $this->assertInstanceOf(CollectableListItem::class, $item);

        $this->repository->save($item);

        $this->repository->update($item->id, ['quantity' => 5, 'variant_id' => 'v1']);

        $updated = $this->repository->findById($item->id);
        $this->assertInstanceOf(CollectableListItem::class, $updated);
        $this->assertEquals(5, $updated->quantity);
        $this->assertEquals('v1', $updated->variant_id);
    }

    public function testDelete(): void
    {
        $item = CollectableListItem::create(['list_id' => 'l1', 'collectable_id' => 'c1', 'quantity' => 1]);
        $this->assertInstanceOf(CollectableListItem::class, $item);

        $this->repository->save($item);
        $this->repository->delete($item->id);

        $found = $this->repository->findById($item->id);
        $this->assertNull($found);
    }
}