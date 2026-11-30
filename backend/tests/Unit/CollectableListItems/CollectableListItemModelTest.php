<?php
declare(strict_types=1);
namespace Tests\Unit\CollectableListItems;

use Izumi\Backend\app\Models\CollectableListItem\CollectableListItem;
use PHPUnit\Framework\TestCase;

class CollectableListItemModelTest extends TestCase
{
    private ?CollectableListItem $item;

    public function setUp(): void
    {
        $item = CollectableListItem::create([
            'list_id' => '550e8400-e29b-41d4-a716-446655440000',
            'collectable_id' => '550e8400-e29b-41d4-a716-446655440001',
            'variant_id' => '550e8400-e29b-41d4-a716-446655440002',
            'quantity' => 2,
        ]);
        if ($item instanceof CollectableListItem) {
            $this->item = $item;
        } else {
            $this->fail('Failed to create list item in setUp');
        }
    }

    public function testItemCreation(): void
    {
        $this->assertInstanceOf(CollectableListItem::class, $this->item);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440000', $this->item->list_id);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440001', $this->item->collectable_id);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440002', $this->item->variant_id);
        $this->assertEquals(2, $this->item->quantity);
    }

    public function testItemCreationWithoutVariant(): void
    {
        $item = CollectableListItem::create([
            'list_id' => '550e8400-e29b-41d4-a716-446655440000',
            'collectable_id' => '550e8400-e29b-41d4-a716-446655440001',
            'quantity' => 1,
        ]);

        $this->assertInstanceOf(CollectableListItem::class, $item);
        $this->assertNull($item->variant_id);
        $this->assertEquals(1, $item->quantity);
    }

    public function testItemCreationWithInvalidData(): void
    {
        $item = CollectableListItem::create([
            'list_id' => '',
            'collectable_id' => '',
            'variant_id' => 'invalid',
            'quantity' => 0,
        ]);

        $this->assertIsArray($item);
        $this->assertContainsOnlyInstancesOf(\Izumi\Backend\app\Shared\Errors\Error::class, $item);
    }

    public function testItemReconstruction(): void
    {
        $reconstructed = CollectableListItem::fromArray([
            'id' => $this->item->id,
            'list_id' => $this->item->list_id,
            'collectable_id' => $this->item->collectable_id,
            'variant_id' => $this->item->variant_id,
            'quantity' => $this->item->quantity,
        ]);

        $this->assertInstanceOf(CollectableListItem::class, $reconstructed);
        $this->assertEquals($this->item->id, $reconstructed->id);
        $this->assertEquals($this->item->list_id, $reconstructed->list_id);
        $this->assertEquals($this->item->collectable_id, $reconstructed->collectable_id);
        $this->assertEquals($this->item->variant_id, $reconstructed->variant_id);
        $this->assertEquals($this->item->quantity, $reconstructed->quantity);
    }

    public function testItemUpdate(): void
    {
        $errors = $this->item->update([
            'quantity' => 3,
            'variant_id' => '550e8400-e29b-41d4-a716-446655440003',
        ]);

        $this->assertEmpty($errors);
        $this->assertEquals(3, $this->item->quantity);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440003', $this->item->variant_id);
    }

    public function testItemToArray(): void
    {
        $array = $this->item->toArray();

        $this->assertArrayHasKey('id', $array);
        $this->assertArrayHasKey('list_id', $array);
        $this->assertArrayHasKey('collectable_id', $array);
        $this->assertArrayHasKey('variant_id', $array);
        $this->assertArrayHasKey('quantity', $array);
    }
}