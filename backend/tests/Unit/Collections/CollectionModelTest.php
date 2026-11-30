<?php
declare(strict_types=1);
namespace Tests\Unit\Collections;

use Izumi\Backend\app\Models\Collection\Collection;
use PHPUnit\Framework\TestCase;

class CollectionModelTest extends TestCase
{
    private ?Collection $collection;

    public function setUp(): void
    {
        $collection = Collection::create([
            'name' => 'Pokémon Base Set',
            'description' => 'First edition Pokémon TCG set',
            'image_url' => 'https://example.com/collection.jpg',
            'franchise' => 'Pokémon',
            'release_date' => '1999-01-09',
        ]);
        if ($collection instanceof Collection) {
            $this->collection = $collection;
        } else {
            $this->fail('Failed to create collection in setUp');
        }
    }

    public function testCollectionCreation(): void
    {
        $this->assertInstanceOf(Collection::class, $this->collection);
        $this->assertEquals('Pokémon Base Set', $this->collection->name);
        $this->assertEquals('First edition Pokémon TCG set', $this->collection->description);
        $this->assertEquals('https://example.com/collection.jpg', $this->collection->image_url);
        $this->assertEquals('Pokémon', $this->collection->franchise);
        $this->assertEquals('1999-01-09', $this->collection->release_date);
    }

    public function testCollectionCreationWithInvalidData(): void
    {
        $collection = Collection::create([
            'name' => '',
            'image_url' => 'invalid-url',
            'release_date' => 'invalid-date',
        ]);

        $this->assertIsArray($collection);
        $this->assertContainsOnlyInstancesOf(\Izumi\Backend\app\Shared\Errors\Error::class, $collection);
    }

    public function testCollectionReconstruction(): void
    {
        $reconstructed = Collection::fromArray([
            'id' => $this->collection->id,
            'name' => $this->collection->name,
            'description' => $this->collection->description,
            'image_url' => $this->collection->image_url,
            'franchise' => $this->collection->franchise,
            'release_date' => $this->collection->release_date,
        ]);

        $this->assertInstanceOf(Collection::class, $reconstructed);
        $this->assertEquals($this->collection->id, $reconstructed->id);
        $this->assertEquals($this->collection->name, $reconstructed->name);
        $this->assertEquals($this->collection->description, $reconstructed->description);
        $this->assertEquals($this->collection->image_url, $reconstructed->image_url);
        $this->assertEquals($this->collection->franchise, $reconstructed->franchise);
        $this->assertEquals($this->collection->release_date, $reconstructed->release_date);
    }

    public function testCollectionUpdate(): void
    {
        $errors = $this->collection->update([
            'name' => 'Updated Name',
            'description' => 'Updated Description',
        ]);

        $this->assertEmpty($errors);
        $this->assertEquals('Updated Name', $this->collection->name);
        $this->assertEquals('Updated Description', $this->collection->description);
    }

    public function testCollectionToArray(): void
    {
        $array = $this->collection->toArray();

        $this->assertArrayHasKey('id', $array);
        $this->assertArrayHasKey('name', $array);
        $this->assertArrayHasKey('description', $array);
        $this->assertArrayHasKey('image_url', $array);
        $this->assertArrayHasKey('franchise', $array);
        $this->assertArrayHasKey('release_date', $array);
    }
}