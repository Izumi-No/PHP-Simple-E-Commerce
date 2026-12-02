<?php

namespace Izumi\Backend\app\Models\Order;

use Izumi\Backend\app\Models\Order\Errors\InvalidItemsError;
use Izumi\Backend\app\Models\Order\Errors\InvalidStatusError;
use Izumi\Backend\app\Models\Order\Errors\InvalidTotalsError;
use Izumi\Backend\app\Models\Order\Errors\InvalidUserError;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Model;

final class Order extends Model
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_PAID = 'paid';
    public const STATUS_EXPIRED = 'expired';
    public const STATUS_CANCELLED = 'cancelled';

    private const VALID_STATUSES = [
        self::STATUS_PENDING,
        self::STATUS_PAID,
        self::STATUS_EXPIRED,
        self::STATUS_CANCELLED,
    ];

    private const UPDATABLE_FIELDS = [
        'status',
        'payment_id',
        'payment_status',
        'pix_br_code',
        'pix_br_code_base64',
        'pix_expires_at',
        'paid_at',
    ];

    private function __construct(
        public string $user_id,
        public string $status,
        public array $items,
        public array $customer,
        public array $shipping,
        public float $subtotal,
        public float $shipping_price,
        public float $total,
        public string $currency = 'BRL',
        public string $payment_provider = 'abacatepay',
        public ?string $payment_id = null,
        public ?string $payment_status = null,
        public ?string $pix_br_code = null,
        public ?string $pix_br_code_base64 = null,
        public ?string $pix_expires_at = null,
        public ?string $paid_at = null,
        public ?string $deleted_at = null,
        string $id = '',
    ) {
        parent::__construct($id);
    }

    /**
     * @param array{
     *     user_id: string,
     *     items: array,
     *     customer: array,
     *     shipping: array,
     *     subtotal: float|int,
     *     shipping_price: float|int,
     *     total: float|int,
     *     status?: string,
     *     currency?: string,
     *     payment_provider?: string,
     *     payment_id?: ?string,
     *     payment_status?: ?string,
     *     pix_br_code?: ?string,
     *     pix_br_code_base64?: ?string,
     *     pix_expires_at?: ?string,
     *     paid_at?: ?string,
     * } $data
     * @return list<Error>|self
     */
    public static function create(array $data): array|self
    {
        $userId = $data['user_id'] ?? '';
        $status = $data['status'] ?? self::STATUS_PENDING;
        $items = $data['items'] ?? [];
        $customer = $data['customer'] ?? [];
        $shipping = $data['shipping'] ?? [];
        $subtotal = (float) ($data['subtotal'] ?? 0);
        $shippingPrice = (float) ($data['shipping_price'] ?? 0);
        $total = (float) ($data['total'] ?? 0);

        $errors = self::validate($userId, $status, $items, $subtotal, $shippingPrice, $total);

        if ($errors !== []) {
            return $errors;
        }

        return new self(
            user_id: $userId,
            status: $status,
            items: $items,
            customer: $customer,
            shipping: $shipping,
            subtotal: $subtotal,
            shipping_price: $shippingPrice,
            total: $total,
            currency: $data['currency'] ?? 'BRL',
            payment_provider: $data['payment_provider'] ?? 'abacatepay',
            payment_id: $data['payment_id'] ?? null,
            payment_status: $data['payment_status'] ?? null,
            pix_br_code: $data['pix_br_code'] ?? null,
            pix_br_code_base64: $data['pix_br_code_base64'] ?? null,
            pix_expires_at: $data['pix_expires_at'] ?? null,
            paid_at: $data['paid_at'] ?? null,
        );
    }

    /**
     * @param array<string, mixed> $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            user_id: (string) $data['user_id'],
            status: (string) $data['status'],
            items: is_string($data['items'] ?? null) ? json_decode($data['items'], true) : ($data['items'] ?? []),
            customer: is_string($data['customer'] ?? null) ? json_decode($data['customer'], true) : ($data['customer'] ?? []),
            shipping: is_string($data['shipping'] ?? null) ? json_decode($data['shipping'], true) : ($data['shipping'] ?? []),
            subtotal: (float) $data['subtotal'],
            shipping_price: (float) $data['shipping_price'],
            total: (float) $data['total'],
            currency: $data['currency'] ?? 'BRL',
            payment_provider: $data['payment_provider'] ?? 'abacatepay',
            payment_id: $data['payment_id'] ?? null,
            payment_status: $data['payment_status'] ?? null,
            pix_br_code: $data['pix_br_code'] ?? null,
            pix_br_code_base64: $data['pix_br_code_base64'] ?? null,
            pix_expires_at: isset($data['pix_expires_at']) ? (string) $data['pix_expires_at'] : null,
            paid_at: isset($data['paid_at']) ? (string) $data['paid_at'] : null,
            deleted_at: $data['deleted_at'] ?? null,
            id: (string) $data['id'],
        );
    }

    /**
     * @param array<string, mixed> $data
     * @return list<Error>
     */
    public function update(array $data): array
    {
        $errors = [];

        if (array_key_exists('status', $data) && !in_array($data['status'], self::VALID_STATUSES, true)) {
            $errors[] = new InvalidStatusError();
        }

        foreach (self::UPDATABLE_FIELDS as $field) {
            if (!array_key_exists($field, $data)) {
                continue;
            }
            $this->{$field} = $data[$field];
        }

        return $errors;
    }

    public function isPaid(): bool
    {
        return $this->status === self::STATUS_PAID;
    }

    public function markPaid(?string $paidAt = null): void
    {
        $this->status = self::STATUS_PAID;
        $this->paid_at = $paidAt ?? date('Y-m-d H:i:s');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'status' => $this->status,
            'items' => $this->items,
            'customer' => $this->customer,
            'shipping' => $this->shipping,
            'subtotal' => $this->subtotal,
            'shipping_price' => $this->shipping_price,
            'total' => $this->total,
            'currency' => $this->currency,
            'payment_provider' => $this->payment_provider,
            'payment_id' => $this->payment_id,
            'payment_status' => $this->payment_status,
            'pix_br_code' => $this->pix_br_code,
            'pix_br_code_base64' => $this->pix_br_code_base64,
            'pix_expires_at' => $this->pix_expires_at,
            'paid_at' => $this->paid_at,
            'deleted_at' => $this->deleted_at,
        ];
    }

    /**
     * @return list<Error>
     */
    private static function validate(mixed $userId, mixed $status, mixed $items, float $subtotal, float $shippingPrice, float $total): array
    {
        $errors = [];

        if (!is_string($userId) || trim($userId) === '') {
            $errors[] = new InvalidUserError();
        }

        if (!is_string($status) || !in_array($status, self::VALID_STATUSES, true)) {
            $errors[] = new InvalidStatusError();
        }

        if (!is_array($items) || $items === []) {
            $errors[] = new InvalidItemsError();
        }

        if ($subtotal < 0 || $shippingPrice < 0 || $total < 0) {
            $errors[] = new InvalidTotalsError();
        }

        return $errors;
    }
}
