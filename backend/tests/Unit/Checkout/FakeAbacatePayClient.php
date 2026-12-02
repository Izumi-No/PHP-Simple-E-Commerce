<?php

declare(strict_types=1);

namespace Tests\Unit\Checkout;

use Izumi\Backend\app\Services\AbacatePay\IAbacatePayClient;

final class FakeAbacatePayClient implements IAbacatePayClient
{
    public bool $configured = true;

    /** @var array<int, array<string, mixed>> */
    public array $created = [];

    /** @var array<string, string> */
    public array $statuses = [];

    public ?string $failure = null;

    public function isConfigured(): bool
    {
        return $this->configured;
    }

    public function createPixQrCode(array $data): array
    {
        $this->created[] = $data;

        if ($this->failure !== null) {
            throw new \Izumi\Backend\app\Services\AbacatePay\AbacatePayException($this->failure);
        }

        $id = 'pix_char_fake' . count($this->created);

        return [
            'success' => true,
            'data' => [
                'id' => $id,
                'amount' => $data['amount'] ?? 0,
                'status' => 'PENDING',
                'brCode' => '00020126fake-br-code',
                'brCodeBase64' => 'data:image/png;base64,ZmFrZQ==',
                'expiresAt' => '2026-12-02T21:00:00.000Z',
            ],
            'error' => null,
        ];
    }

    public function checkPixQrCode(string $id): array
    {
        return [
            'success' => true,
            'data' => [
                'id' => $id,
                'status' => $this->statuses[$id] ?? 'PENDING',
                'expiresAt' => '2026-12-02T21:00:00.000Z',
            ],
            'error' => null,
        ];
    }

    public function listByExternalId(string $externalId): array
    {
        return [];
    }

    public function simulatePixPayment(string $id): array
    {
        $this->statuses[$id] = 'PAID';

        return [
            'success' => true,
            'data' => [
                'id' => $id,
                'status' => 'PAID',
            ],
            'error' => null,
        ];
    }
}
