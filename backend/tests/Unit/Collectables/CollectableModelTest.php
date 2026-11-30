<?php
declare(strict_types=1);
namespace Tests\Unit\Collectables;

use Izumi\Backend\app\Models\Collectable\Collectable;
use PHPUnit\Framework\TestCase;

class CollectableModelTest extends TestCase
{
    private ?Collectable $collectable;

    public function setUp(): void
    {
        $collectable = Collectable::create([
            'shop_id' => '550e8400-e29b-41d4-a716-446655440000',
            'collection_id' => '550e8400-e29b-41d4-a716-446655440001',
            'name' => 'Charizard Holo',
            'description' => 'First edition Charizard holographic card',
            'images' => ['https://example.com/charizard1.jpg', 'https://example.com/charizard2.jpg'],
            'price' => 1500.00,
        ]);
        if ($collectable instanceof Collectable) {
            $this->collectable = $collectable;
        } else {
            $this->fail('Failed to create collectable in setUp');
        }
    }

    public function testCollectableCreation(): void
    {
        $this->assertInstanceOf(Collectable::class, $this->collectable);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440000', $this->collectable->shop_id);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440001', $this->collectable->collection_id);
        $this->assertEquals('Charizard Holo', $this->collectable->name);
        $this->assertEquals('First edition Charizard holographic card', $this->collectable->description);
        $this->assertEquals(['https://example.com/charizard1.jpg', 'https://example.com/charizard2.jpg'], $this->collectable->images);
        $this->assertEquals(1500.00, $this->collectable->price);
    }

    public function testCollectableCreationWithInvalidData(): void
    {
        $collectable = Collectable::create([
            'shop_id' => '',
            'name' => '',
            'description' => '',
            'images' => ['invalid-url'],
            'price' => -100,
        ]);

        $this->assertIsArray($collectable);
        $this->assertContainsOnlyInstancesOf(\Izumi\Backend\app\Shared\Errors\Error::class, $collectable);
    }

    public function testCollectableReconstruction(): void
    {
        $reconstructed = Collectable::fromArray([
            'id' => $this->collectable->id,
            'shop_id' => $this->collectable->shop_id,
            'collection_id' => $this->collectable->collection_id,
            'name' => $this->collectable->name,
            'description' => $this->collectable->description,
            'images' => $this->collectable->images,
            'price' => $this->collectable->price,
        ]);

        $this->assertInstanceOf(Collectable::class, $reconstructed);
        $this->assertEquals($this->collectable->id, $reconstructed->id);
        $this->assertEquals($this->collectable->shop_id, $reconstructed->shop_id);
        $this->assertEquals($this->collectable->collection_id, $reconstructed->collection_id);
        $this->assertEquals($this->collectable->name, $reconstructed->name);
        $this->assertEquals($this->collectable->description, $reconstructed->description);
        $this->assertEquals($this->collectable->images, $reconstructed->images);
        $this->assertEquals($this->collectable->price, $reconstructed->price);
    }

    public function testCollectableUpdate(): void
    {
        $errors = $this->collectable->update([
            'name' => 'Updated Charizard',
            'price' => 2000.00,
            'images' => ['https://example.com/new.jpg'],
        ]);

        $this->assertEmpty($errors);
        $this->assertEquals('Updated Charizard', $this->collectable->name);
        $this->assertEquals(2000.00, $this->collectable->price);
        $this->assertEquals(['https://example.com/new.jpg'], $this->collectable->images);
    }

    public function testCollectableToArray(): void
    {
        $array = $this->collectable->toArray();

        $this->assertArrayHasKey('id', $array);
        $this->assertArrayHasKey('shop_id', $array);
        $this->assertArrayHasKey('collection_id', $array);
        $this->assertArrayHasKey('name', $array);
        $this->assertArrayHasKey('description', $array);
        $this->assertArrayHasKey('images', $array);
        $this->assertArrayHasKey('price', $array);
    }
}