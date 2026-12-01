<?php
declare(strict_types=1);
namespace Tests\Unit\Collectables;

use Izumi\Backend\app\Models\Collectable\Collectable;
use Izumi\Backend\app\Repositories\Collectables\InMemoryCollectablesRepository;
use PHPUnit\Framework\TestCase;

class InMemoryCollectablesRepositoryTest extends TestCase
{
    private InMemoryCollectablesRepository $repository;

    public function setUp(): void
    {
        $this->repository = new InMemoryCollectablesRepository();
    }

    public function testSaveAndFindById(): void
    {
        $collectable = Collectable::create([
            'shop_id' => '550e8400-e29b-41d4-a716-446655440000',
            'name' => 'Test Collectable',
            'description' => 'Description',
            'images' => ['https://example.com/img.jpg'],
            'price' => 100.00,
        ]);
        $this->assertInstanceOf(Collectable::class, $collectable);

        $saved = $this->repository->save($collectable);
        $this->assertSame($collectable, $saved);

        $found = $this->repository->findById($collectable->id);
        $this->assertInstanceOf(Collectable::class, $found);
        $this->assertEquals($collectable->id, $found->id);
    }

    public function testFindByShop(): void
    {
        $shopId = '550e8400-e29b-41d4-a716-446655440000';
        $otherShopId = '550e8400-e29b-41d4-a716-446655440001';

        $c1 = Collectable::create(['shop_id' => $shopId, 'name' => 'C1', 'description' => 'D', 'images' => ['https://example.com/i.jpg'], 'price' => 10]);
        $c2 = Collectable::create(['shop_id' => $shopId, 'name' => 'C2', 'description' => 'D', 'images' => ['https://example.com/i.jpg'], 'price' => 20]);
        $c3 = Collectable::create(['shop_id' => $otherShopId, 'name' => 'C3', 'description' => 'D', 'images' => ['https://example.com/i.jpg'], 'price' => 30]);
        $this->assertInstanceOf(Collectable::class, $c1);
        $this->assertInstanceOf(Collectable::class, $c2);
        $this->assertInstanceOf(Collectable::class, $c3);

        $this->repository->save($c1);
        $this->repository->save($c2);
        $this->repository->save($c3);

        $shopItems = $this->repository->findByShop($shopId);
        $this->assertCount(2, $shopItems);
    }

    public function testFindByCollection(): void
    {
        $collId = '550e8400-e29b-41d4-a716-446655440000';

        $c1 = Collectable::create(['shop_id' => 's1', 'collection_id' => $collId, 'name' => 'C1', 'description' => 'D', 'images' => ['https://example.com/i.jpg'], 'price' => 10]);
        $c2 = Collectable::create(['shop_id' => 's2', 'collection_id' => $collId, 'name' => 'C2', 'description' => 'D', 'images' => ['https://example.com/i.jpg'], 'price' => 20]);
        $c3 = Collectable::create(['shop_id' => 's3', 'name' => 'C3', 'description' => 'D', 'images' => ['https://example.com/i.jpg'], 'price' => 30]);
        $this->assertInstanceOf(Collectable::class, $c1);
        $this->assertInstanceOf(Collectable::class, $c2);
        $this->assertInstanceOf(Collectable::class, $c3);

        $this->repository->save($c1);
        $this->repository->save($c2);
        $this->repository->save($c3);

        $collectionItems = $this->repository->findByCollection($collId);
        $this->assertCount(2, $collectionItems);
    }

    public function testSearch(): void
    {
        $c1 = Collectable::create(['shop_id' => 's1', 'name' => 'Charizard Holo', 'description' => 'Fire pokemon', 'images' => ['https://example.com/i.jpg'], 'price' => 100]);
        $c2 = Collectable::create(['shop_id' => 's2', 'name' => 'Pikachu', 'description' => 'Electric mouse', 'images' => ['https://example.com/i.jpg'], 'price' => 50]);
        $c3 = Collectable::create(['shop_id' => 's3', 'name' => 'Blastoise', 'description' => 'Water turtle', 'images' => ['https://example.com/i.jpg'], 'price' => 80]);
        $this->assertInstanceOf(Collectable::class, $c1);
        $this->assertInstanceOf(Collectable::class, $c2);
        $this->assertInstanceOf(Collectable::class, $c3);

        $this->repository->save($c1);
        $this->repository->save($c2);
        $this->repository->save($c3);

        $results = $this->repository->search('charizard');
        $this->assertCount(1, $results);
        $this->assertEquals('Charizard Holo', $results[0]->name);

        $results = $this->repository->search('pokemon');
        $this->assertCount(1, $results);
    }

    public function testUpdate(): void
    {
        $collectable = Collectable::create(['shop_id' => 's1', 'name' => 'Original', 'description' => 'D', 'images' => ['https://example.com/i.jpg'], 'price' => 10]);
        $this->assertInstanceOf(Collectable::class, $collectable);

        $this->repository->save($collectable);

        $this->repository->update($collectable->id, ['name' => 'Updated', 'price' => 20.00]);

        $updated = $this->repository->findById($collectable->id);
        $this->assertInstanceOf(Collectable::class, $updated);
        $this->assertEquals('Updated', $updated->name);
        $this->assertEquals(20.00, $updated->price);
    }

    public function testDelete(): void
    {
        $collectable = Collectable::create(['shop_id' => 's1', 'name' => 'To Delete', 'description' => 'D', 'images' => ['https://example.com/i.jpg'], 'price' => 10]);
        $this->assertInstanceOf(Collectable::class, $collectable);

        $this->repository->save($collectable);
        $this->repository->delete($collectable->id);

        $found = $this->repository->findById($collectable->id);
        $this->assertNull($found);
    }
}