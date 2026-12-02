<?php

namespace Izumi\Backend\app\Repositories\Orders;

use Izumi\Backend\app\Models\Order\Order;

interface IOrdersRepository
{
    public function save(Order $data): Order;

    public function findById(string $id): ?Order;

    /** @return array<Order> */
    public function findByUser(string $userId): array;

    public function findByPaymentId(string $paymentId): ?Order;

    /** @param array<string, mixed> $data */
    public function update(string $id, array $data): void;

    public function delete(string $id): void;
}
