<?php

namespace Izumi\Backend\app\Repositories\Orders;

use Izumi\Backend\app\Models\Order\Order;

final class InMemoryOrdersRepository implements IOrdersRepository
{
    /** @var array<string, Order> */
    private array $orders = [];

    public function save(Order $data): Order
    {
        $this->orders[$data->id] = $data;
        return $data;
    }

    public function findById(string $id): ?Order
    {
        $order = $this->orders[$id] ?? null;
        if ($order !== null && $order->deleted_at !== null) {
            return null;
        }
        return $order;
    }

    /** @return array<Order> */
    public function findByUser(string $userId): array
    {
        return array_values(array_filter(
            $this->orders,
            fn(Order $o) => $o->user_id === $userId && $o->deleted_at === null,
        ));
    }

    public function findByPaymentId(string $paymentId): ?Order
    {
        foreach ($this->orders as $order) {
            if ($order->payment_id === $paymentId && $order->deleted_at === null) {
                return $order;
            }
        }
        return null;
    }

    /** @param array<string, mixed> $data */
    public function update(string $id, array $data): void
    {
        $order = $this->orders[$id] ?? null;
        if ($order === null) {
            return;
        }
        $order->update($data);
    }

    public function delete(string $id): void
    {
        if (isset($this->orders[$id])) {
            $this->orders[$id]->deleted_at = date('Y-m-d H:i:s');
        }
    }
}
