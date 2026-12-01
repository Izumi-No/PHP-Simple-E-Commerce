<?php
declare(strict_types=1);
namespace Tests\Unit\Impressions;

use Izumi\Backend\app\Models\Impression\Impression;
use Izumi\Backend\app\Repositories\Impressions\InMemoryImpressionsRepository;
use PHPUnit\Framework\TestCase;

class InMemoryImpressionsRepositoryTest extends TestCase
{
    private InMemoryImpressionsRepository $repository;

    public function setUp(): void
    {
        $this->repository = new InMemoryImpressionsRepository();
    }

    public function testSaveAndFindById(): void
    {
        $impression = Impression::create([
            'user_id' => '550e8400-e29b-41d4-a716-446655440000',
            'collectable_id' => '550e8400-e29b-41d4-a716-446655440001',
            'rating' => 5,
            'content' => 'Great!',
        ]);
        $this->assertInstanceOf(Impression::class, $impression);

        $saved = $this->repository->save($impression);
        $this->assertSame($impression, $saved);

        $found = $this->repository->findById($impression->id);
        $this->assertInstanceOf(Impression::class, $found);
        $this->assertEquals($impression->id, $found->id);
    }

    public function testFindByCollectable(): void
    {
        $collectableId = '550e8400-e29b-41d4-a716-446655440001';

        $i1 = Impression::create(['user_id' => 'u1', 'collectable_id' => $collectableId, 'rating' => 5, 'content' => 'Great']);
        $i2 = Impression::create(['user_id' => 'u2', 'collectable_id' => $collectableId, 'rating' => 4, 'content' => 'Good']);
        $i3 = Impression::create(['user_id' => 'u3', 'collectable_id' => 'other', 'rating' => 3, 'content' => 'OK']);
        $this->assertInstanceOf(Impression::class, $i1);
        $this->assertInstanceOf(Impression::class, $i2);
        $this->assertInstanceOf(Impression::class, $i3);

        $this->repository->save($i1);
        $this->repository->save($i2);
        $this->repository->save($i3);

        $impressions = $this->repository->findByCollectable($collectableId);
        $this->assertCount(2, $impressions);
    }

    public function testFindByUser(): void
    {
        $userId = '550e8400-e29b-41d4-a716-446655440000';

        $i1 = Impression::create(['user_id' => $userId, 'collectable_id' => 'c1', 'rating' => 5]);
        $i2 = Impression::create(['user_id' => $userId, 'collectable_id' => 'c2', 'rating' => 4]);
        $i3 = Impression::create(['user_id' => 'other', 'collectable_id' => 'c3', 'rating' => 3]);
        $this->assertInstanceOf(Impression::class, $i1);
        $this->assertInstanceOf(Impression::class, $i2);
        $this->assertInstanceOf(Impression::class, $i3);

        $this->repository->save($i1);
        $this->repository->save($i2);
        $this->repository->save($i3);

        $impressions = $this->repository->findByUser($userId);
        $this->assertCount(2, $impressions);
    }

    public function testFindByUserAndCollectable(): void
    {
        $userId = 'u1';
        $collectableId = 'c1';

        $i1 = Impression::create(['user_id' => $userId, 'collectable_id' => $collectableId, 'rating' => 5]);
        $i2 = Impression::create(['user_id' => $userId, 'collectable_id' => 'c2', 'rating' => 4]);
        $this->assertInstanceOf(Impression::class, $i1);
        $this->assertInstanceOf(Impression::class, $i2);

        $this->repository->save($i1);
        $this->repository->save($i2);

        $found = $this->repository->findByUserAndCollectable($userId, $collectableId);
        $this->assertInstanceOf(Impression::class, $found);
        $this->assertEquals($i1->id, $found->id);

        $notFound = $this->repository->findByUserAndCollectable('u2', $collectableId);
        $this->assertNull($notFound);
    }

    public function testUpdate(): void
    {
        $impression = Impression::create(['user_id' => 'u1', 'collectable_id' => 'c1', 'rating' => 5, 'content' => 'Original']);
        $this->assertInstanceOf(Impression::class, $impression);

        $this->repository->save($impression);

        $this->repository->update($impression->id, ['rating' => 4, 'content' => 'Updated']);

        $updated = $this->repository->findById($impression->id);
        $this->assertInstanceOf(Impression::class, $updated);
        $this->assertEquals(4, $updated->rating);
        $this->assertEquals('Updated', $updated->content);
    }

    public function testDelete(): void
    {
        $impression = Impression::create(['user_id' => 'u1', 'collectable_id' => 'c1', 'rating' => 5]);
        $this->assertInstanceOf(Impression::class, $impression);

        $this->repository->save($impression);
        $this->repository->delete($impression->id);

        $found = $this->repository->findById($impression->id);
        $this->assertNull($found);
    }
}