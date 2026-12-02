<?php

namespace Izumi\Backend\app\Repositories\Orders;

use Izumi\Backend\app\Models\Order\Order;
use PDO;
use PDOException;
use RuntimeException;

final class PostgresOrdersRepository implements IOrdersRepository
{
    public function __construct(private PDO $pdo) {}

    public function save(Order $data): Order
    {
        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO orders ( user_id, status, items, customer, shipping, subtotal, shipping_price, total, currency, payment_provider, payment_id, payment_status, pix_br_code, pix_br_code_base64, pix_expires_at, paid_at )
                 VALUES ( :user_id, :status, :items, :customer, :shipping, :subtotal, :shipping_price, :total, :currency, :payment_provider, :payment_id, :payment_status, :pix_br_code, :pix_br_code_base64, :pix_expires_at, :paid_at )
                 RETURNING *",
            );
            $stmt->execute([
                ':user_id' => $data->user_id,
                ':status' => $data->status,
                ':items' => json_encode($data->items, JSON_THROW_ON_ERROR),
                ':customer' => json_encode($data->customer, JSON_THROW_ON_ERROR),
                ':shipping' => json_encode($data->shipping, JSON_THROW_ON_ERROR),
                ':subtotal' => $data->subtotal,
                ':shipping_price' => $data->shipping_price,
                ':total' => $data->total,
                ':currency' => $data->currency,
                ':payment_provider' => $data->payment_provider,
                ':payment_id' => $data->payment_id,
                ':payment_status' => $data->payment_status,
                ':pix_br_code' => $data->pix_br_code,
                ':pix_br_code_base64' => $data->pix_br_code_base64,
                ':pix_expires_at' => $data->pix_expires_at,
                ':paid_at' => $data->paid_at,
            ]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row === false) {
                throw new RuntimeException('Order was not returned after creation.');
            }
            return Order::fromArray($row);
        } catch (PDOException $e) {
            throw new RuntimeException('Failed to create order: ' . $e->getMessage(), previous: $e);
        }
    }

    public function findById(string $id): ?Order
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM orders WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return Order::fromArray($row);
    }

    /** @return array<Order> */
    public function findByUser(string $userId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM orders WHERE user_id = :user_id AND deleted_at IS NULL ORDER BY created_at DESC',
        );
        $stmt->execute([':user_id' => $userId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(
            fn(array $row): Order => Order::fromArray($row),
            $rows,
        );
    }

    public function findByPaymentId(string $paymentId): ?Order
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM orders WHERE payment_id = :payment_id AND deleted_at IS NULL',
        );
        $stmt->execute([':payment_id' => $paymentId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            return null;
        }
        return Order::fromArray($row);
    }

    /** @param array<string, mixed> $data */
    public function update(string $id, array $data): void
    {
        $allowed = [
            'status' => 'status',
            'payment_id' => 'payment_id',
            'payment_status' => 'payment_status',
            'pix_br_code' => 'pix_br_code',
            'pix_br_code_base64' => 'pix_br_code_base64',
            'pix_expires_at' => 'pix_expires_at',
            'paid_at' => 'paid_at',
        ];

        $sets = [];
        $params = [':id' => $id];

        foreach ($data as $field => $value) {
            if (!isset($allowed[$field])) {
                continue;
            }
            $sets[] = "{$allowed[$field]} = :{$field}";
            $params[":{$field}"] = $value;
        }

        if ($sets === []) {
            return;
        }

        $sets[] = 'updated_at = CURRENT_TIMESTAMP';

        $stmt = $this->pdo->prepare(
            'UPDATE orders SET ' . implode(', ', $sets) . ' WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute($params);
    }

    public function delete(string $id): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE orders SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND deleted_at IS NULL',
        );
        $stmt->execute([':id' => $id]);
    }
}
