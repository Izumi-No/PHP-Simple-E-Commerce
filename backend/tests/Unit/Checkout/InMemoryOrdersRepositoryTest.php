<?php

declare(strict_types=1);

namespace Tests\Unit\Checkout;

use Izumi\Backend\app\Models\Order\Order;
use Izumi\Backend\app\Repositories\Orders\InMemoryOrdersRepository;
use PHPUnit\Framework\TestCase;

final class InMemoryOrdersRepositoryTest extends TestCase
{
    private InMemoryOrdersRepository $repository;

    protected function setUp(): void
    {
        $this->repository = new InMemoryOrdersRepository();
    }

    public function testSaveAndFindById(): void
    {
        $order = $this->makeOrder();

        $this->repository->save($order);

        $found = $this->repository->findById($order->id);
        $this->assertNotNull($found);
        $this->assertSame($order->id, $found->id);
    }

    public function testFindByUserReturnsOnlyItsOrders(): void
    {
        $first = $this->makeOrder('user-1');
        $second = $this->makeOrder('user-1');
        $other = $this->makeOrder('user-2');

        $this->repository->save($first);
        $this->repository->save($second);
        $this->repository->save($other);

        $this->assertCount(2, $this->repository->findByUser('user-1'));
        $this->assertCount(1, $this->repository->findByUser('user-2'));
    }

    public function testFindByPaymentId(): void
    {
        $order = $this->makeOrder();
        $order->update(['payment_id' => 'pix_char_123']);

        $this->repository->save($order);

        $found = $this->repository->findByPaymentId('pix_char_123');
        $this->assertNotNull($found);
        $this->assertSame($order->id, $found->id);
        $this->assertNull($this->repository->findByPaymentId('pix_char_unknown'));
    }

    public function testDeleteHidesTheOrder(): void
    {
        $order = $this->makeOrder();
        $this->repository->save($order);

        $this->repository->delete($order->id);

        $this->assertNull($this->repository->findById($order->id));
    }

    public function testUpdateChangesPersistedFields(): void
    {
        $order = $this->makeOrder();
        $this->repository->save($order);

        $this->repository->update($order->id, ['status' => Order::STATUS_PAID]);

        $found = $this->repository->findById($order->id);
        $this->assertNotNull($found);
        $this->assertSame(Order::STATUS_PAID, $found->status);
    }

    private function makeOrder(string $userId = 'user-1'): Order
    {
        $order = Order::create([
            'user_id' => $userId,
            'items' => [
                ['collectable_id' => 'collectable-1', 'variant_id' => null, 'quantity' => 1, 'unit_price' => 50.0, 'name' => 'Boneca', 'image' => null],
            ],
            'customer' => ['name' => 'Maria', 'email' => 'maria@email.com', 'tax_id' => '52998224725', 'cellphone' => '11999999999'],
            'shipping' => ['method' => 'pac', 'price' => 15.0],
            'subtotal' => 50.0,
            'shipping_price' => 15.0,
            'total' => 65.0,
        ]);

        $this->assertIsObject($order);

        return $order;
    }
}
