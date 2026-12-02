<?php

namespace Izumi\Backend\app\Services\AbacatePay;

/**
 * Minimal REST client for the AbacatePay v2 API.
 *
 * Base URL: https://api.abacatepay.com/v2 (override with ABACATE_PAY_BASE_URL).
 * Auth: Authorization: Bearer <ABACATE_PAY_API_KEY>. The environment (dev/prod)
 * is defined by the API key itself.
 */
final class AbacatePayClient implements IAbacatePayClient
{
    public const DEFAULT_BASE_URL = 'https://api.abacatepay.com/v2';

    public function __construct(
        private readonly string $apiKey,
        private readonly string $baseUrl = self::DEFAULT_BASE_URL,
        private readonly int $timeoutSeconds = 15,
    ) {}

    public static function fromEnv(): self
    {
        return new self(
            apiKey: (string) (getenv('ABACATE_PAY_API_KEY') ?: ''),
            baseUrl: rtrim((string) (getenv('ABACATE_PAY_BASE_URL') ?: self::DEFAULT_BASE_URL), '/'),
            timeoutSeconds: (int) (getenv('ABACATE_PAY_TIMEOUT_SECONDS') ?: 15),
        );
    }

    public function isConfigured(): bool
    {
        return $this->apiKey !== '';
    }

    public function createPixQrCode(array $data): array
    {
        return $this->request('POST', '/transparents/create', [
            'method' => 'PIX',
            'data' => $data,
        ]);
    }

    public function checkPixQrCode(string $id): array
    {
        return $this->request('GET', '/transparents/check?id=' . urlencode($id));
    }

    /** @return array<int, array<string, mixed>> */
    public function listByExternalId(string $externalId): array
    {
        $result = $this->request('GET', '/transparents/list?externalId=' . urlencode($externalId));
        $data = $result['data'] ?? null;
        return is_array($data) ? array_values($data) : [];
    }

    public function simulatePixPayment(string $id): array
    {
        return $this->request('POST', '/transparents/simulate-payment?id=' . urlencode($id));
    }

    /**
     * @return array{success: bool, data: array<string, mixed>|null, error: string|null}
     */
    private function request(string $method, string $path, ?array $body = null): array
    {
        if (!$this->isConfigured()) {
            throw new AbacatePayException('ABACATE_PAY_API_KEY is not configured.');
        }

        $ch = curl_init($this->baseUrl . $path);
        if ($ch === false) {
            throw new AbacatePayException('Failed to initialize HTTP client.');
        }

        $headers = [
            'Authorization: Bearer ' . $this->apiKey,
            'Accept: application/json',
        ];

        $options = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_TIMEOUT => $this->timeoutSeconds,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_HTTPHEADER => $headers,
        ];

        if ($body !== null) {
            $headers[] = 'Content-Type: application/json';
            $options[CURLOPT_HTTPHEADER] = $headers;
            $options[CURLOPT_POSTFIELDS] = json_encode($body, JSON_THROW_ON_ERROR);
        }

        curl_setopt_array($ch, $options);

        $raw = curl_exec($ch);
        $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $curlError = curl_error($ch);

        if ($raw === false) {
            throw new AbacatePayException('AbacatePay request failed: ' . ($curlError !== '' ? $curlError : 'unknown error'));
        }

        /** @var array{success?: bool, data?: mixed, error?: mixed}|null $decoded */
        $decoded = json_decode((string) $raw, true);

        if (!is_array($decoded)) {
            throw new AbacatePayException("AbacatePay returned an invalid response (HTTP {$status}).");
        }

        $success = (bool) ($decoded['success'] ?? false);
        $error = $decoded['error'] ?? null;
        $data = $decoded['data'] ?? null;

        if (!$success || !is_array($data)) {
            $message = is_string($error) && $error !== '' ? $error : "AbacatePay request failed (HTTP {$status}).";
            throw new AbacatePayException($message);
        }

        return [
            'success' => true,
            'data' => $data,
            'error' => null,
        ];
    }
}
