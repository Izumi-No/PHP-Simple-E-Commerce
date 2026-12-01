<?php
declare(strict_types=1);
namespace Tests\Unit\CollectableLists;

use Izumi\Backend\app\Models\CollectableList\CollectableList;
use PHPUnit\Framework\TestCase;

class CollectableListModelTest extends TestCase
{
    private ?CollectableList $cart;
    private ?CollectableList $wishlist;

    public function setUp(): void
    {
        $cart = CollectableList::create([
            'user_id' => '550e8400-e29b-41d4-a716-446655440000',
            'type' => 'cart',
        ]);
        if ($cart instanceof CollectableList) {
            $this->cart = $cart;
        } else {
            $this->fail('Failed to create cart in setUp');
        }

        $wishlist = CollectableList::create([
            'user_id' => '550e8400-e29b-41d4-a716-446655440000',
            'type' => 'wishlist',
        ]);
        if ($wishlist instanceof CollectableList) {
            $this->wishlist = $wishlist;
        } else {
            $this->fail('Failed to create wishlist in setUp');
        }
    }

    public function testCartCreation(): void
    {
        $this->assertInstanceOf(CollectableList::class, $this->cart);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440000', $this->cart->user_id);
        $this->assertEquals('cart', $this->cart->type);
    }

    public function testWishlistCreation(): void
    {
        $this->assertInstanceOf(CollectableList::class, $this->wishlist);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440000', $this->wishlist->user_id);
        $this->assertEquals('wishlist', $this->wishlist->type);
    }

    public function testListCreationWithInvalidData(): void
    {
        $list = CollectableList::create([
            'user_id' => '',
            'type' => 'invalid',
        ]);

        $this->assertIsArray($list);
        $this->assertContainsOnlyInstancesOf(\Izumi\Backend\app\Shared\Errors\Error::class, $list);
    }

    public function testListReconstruction(): void
    {
        $reconstructed = CollectableList::fromArray([
            'id' => $this->cart->id,
            'user_id' => $this->cart->user_id,
            'type' => $this->cart->type,
        ]);

        $this->assertInstanceOf(CollectableList::class, $reconstructed);
        $this->assertEquals($this->cart->id, $reconstructed->id);
        $this->assertEquals($this->cart->user_id, $reconstructed->user_id);
        $this->assertEquals($this->cart->type, $reconstructed->type);
    }

    public function testListToArray(): void
    {
        $array = $this->cart->toArray();

        $this->assertArrayHasKey('id', $array);
        $this->assertArrayHasKey('user_id', $array);
        $this->assertArrayHasKey('type', $array);
    }
}