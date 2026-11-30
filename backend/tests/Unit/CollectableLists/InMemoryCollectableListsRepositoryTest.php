<?php
declare(strict_types=1);
namespace Tests\Unit\CollectableLists;

use Izumi\Backend\app\Models\CollectableList\CollectableList;
use Izumi\Backend\app\Repositories\CollectableLists\InMemoryCollectableListsRepository;
use PHPUnit\Framework\TestCase;

class InMemoryCollectableListsRepositoryTest extends TestCase
{
    private InMemoryCollectableListsRepository $repository;

    public function setUp(): void
    {
        $this->repository = new InMemoryCollectableListsRepository();
    }

    public function testSaveAndFindById(): void
    {
        $list = CollectableList::create(['user_id' => 'u1', 'type' => 'cart']);
        $this->assertInstanceOf(CollectableList::class, $list);

        $saved = $this->repository->save($list);
        $this->assertSame($list, $saved);

        $found = $this->repository->findById($list->id);
        $this->assertInstanceOf(CollectableList::class, $found);
        $this->assertEquals($list->id, $found->id);
    }

    public function testFindByUserAndType(): void
    {
        $userId = '550e8400-e29b-41d4-a716-446655440000';

        $cart = CollectableList::create(['user_id' => $userId, 'type' => 'cart']);
        $wishlist = CollectableList::create(['user_id' => $userId, 'type' => 'wishlist']);
        $this->assertInstanceOf(CollectableList::class, $cart);
        $this->assertInstanceOf(CollectableList::class, $wishlist);

        $this->repository->save($cart);
        $this->repository->save($wishlist);

        $foundCart = $this->repository->findByUserAndType($userId, 'cart');
        $this->assertInstanceOf(CollectableList::class, $foundCart);
        $this->assertEquals('cart', $foundCart->type);

        $foundWishlist = $this->repository->findByUserAndType($userId, 'wishlist');
        $this->assertInstanceOf(CollectableList::class, $foundWishlist);
        $this->assertEquals('wishlist', $foundWishlist->type);
    }

    public function testFindByUser(): void
    {
        $userId = '550e8400-e29b-41d4-a716-446655440000';
        $otherUserId = '550e8400-e29b-41d4-a716-446655440001';

        $cart = CollectableList::create(['user_id' => $userId, 'type' => 'cart']);
        $wishlist = CollectableList::create(['user_id' => $userId, 'type' => 'wishlist']);
        $otherCart = CollectableList::create(['user_id' => $otherUserId, 'type' => 'cart']);
        $this->assertInstanceOf(CollectableList::class, $cart);
        $this->assertInstanceOf(CollectableList::class, $wishlist);
        $this->assertInstanceOf(CollectableList::class, $otherCart);

        $this->repository->save($cart);
        $this->repository->save($wishlist);
        $this->repository->save($otherCart);

        $userLists = $this->repository->findByUser($userId);
        $this->assertCount(2, $userLists);
    }

    public function testDelete(): void
    {
        $list = CollectableList::create(['user_id' => 'u1', 'type' => 'cart']);
        $this->assertInstanceOf(CollectableList::class, $list);

        $this->repository->save($list);
        $this->repository->delete($list->id);

        $found = $this->repository->findById($list->id);
        $this->assertNull($found);
    }
}