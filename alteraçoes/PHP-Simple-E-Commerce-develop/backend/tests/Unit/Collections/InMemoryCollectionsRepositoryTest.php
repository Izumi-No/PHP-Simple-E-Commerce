<?php
declare(strict_types=1);
namespace Tests\Unit\Collections;

use Izumi\Backend\app\Models\Collection\Collection;
use Izumi\Backend\app\Repositories\Collections\InMemoryCollectionsRepository;
use PHPUnit\Framework\TestCase;

class InMemoryCollectionsRepositoryTest extends TestCase
{
    private InMemoryCollectionsRepository $repository;

    public function setUp(): void
    {
        $this->repository = new InMemoryCollectionsRepository();
    }

    public function testSaveAndFindById(): void
    {
        $collection = Collection::create([
            'name' => 'Test Collection',
            'description' => 'Description',
            'image_url' => 'https://example.com/img.jpg',
            'franchise' => 'Test',
            'release_date' => '2024-01-01',
        ]);
        $this->assertInstanceOf(Collection::class, $collection);

        $saved = $this->repository->save($collection);
        $this->assertSame($collection, $saved);

        $found = $this->repository->findById($collection->id);
        $this->assertInstanceOf(Collection::class, $found);
        $this->assertEquals($collection->id, $found->id);
        $this->assertEquals($collection->name, $found->name);
    }

    public function testFindByIdNotFound(): void
    {
        $found = $this->repository->findById('non-existent-id');
        $this->assertNull($found);
    }

    public function testFindAll(): void
    {
        $c1 = Collection::create(['name' => 'Collection 1']);
        $c2 = Collection::create(['name' => 'Collection 2']);
        $this->assertInstanceOf(Collection::class, $c1);
        $this->assertInstanceOf(Collection::class, $c2);

        $this->repository->save($c1);
        $this->repository->save($c2);

        $all = $this->repository->findAll();
        $this->assertCount(2, $all);
    }

    public function testFindByFranchise(): void
    {
        $c1 = Collection::create(['name' => 'Pokemon 1', 'franchise' => 'Pokémon']);
        $c2 = Collection::create(['name' => 'Pokemon 2', 'franchise' => 'Pokémon']);
        $c3 = Collection::create(['name' => 'Magic 1', 'franchise' => 'Magic']);
        $this->assertInstanceOf(Collection::class, $c1);
        $this->assertInstanceOf(Collection::class, $c2);
        $this->assertInstanceOf(Collection::class, $c3);

        $this->repository->save($c1);
        $this->repository->save($c2);
        $this->repository->save($c3);

        $pokemon = $this->repository->findByFranchise('Pokémon');
        $this->assertCount(2, $pokemon);

        $magic = $this->repository->findByFranchise('Magic');
        $this->assertCount(1, $magic);
    }

    public function testUpdate(): void
    {
        $collection = Collection::create(['name' => 'Original']);
        $this->assertInstanceOf(Collection::class, $collection);

        $this->repository->save($collection);

        $this->repository->update($collection->id, ['name' => 'Updated', 'description' => 'New desc']);

        $updated = $this->repository->findById($collection->id);
        $this->assertInstanceOf(Collection::class, $updated);
        $this->assertEquals('Updated', $updated->name);
        $this->assertEquals('New desc', $updated->description);
    }

    public function testDelete(): void
    {
        $collection = Collection::create(['name' => 'To Delete']);
        $this->assertInstanceOf(Collection::class, $collection);

        $this->repository->save($collection);
        $this->repository->delete($collection->id);

        $found = $this->repository->findById($collection->id);
        $this->assertNull($found);
    }
}