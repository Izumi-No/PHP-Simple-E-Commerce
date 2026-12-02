<?php

namespace Izumi\Backend\app\Services\AbacatePay;

interface IAbacatePayClient
{
    public function isConfigured(): bool;

    /**
     * Creates a transparent PIX QR code.
     *
     * @param array<string, mixed> $data Payload inside "data": amount (cents), expiresIn,
     *                                   description, externalId, customer, metadata.
     * @return array{success: bool, data: array<string, mixed>|null, error: string|null}
     */
    public function createPixQrCode(array $data): array;

    /**
     * Light status check of a transparent PIX.
     *
     * @return array{success: bool, data: array<string, mixed>|null, error: string|null}
     */
    public function checkPixQrCode(string $id): array;

    /**
     * @return array<int, array<string, mixed>>
     */
    public function listByExternalId(string $externalId): array;

    /**
     * Simulates payment of a transparent PIX (dev-mode keys only).
     *
     * @return array{success: bool, data: array<string, mixed>|null, error: string|null}
     */
    public function simulatePixPayment(string $id): array;
}
