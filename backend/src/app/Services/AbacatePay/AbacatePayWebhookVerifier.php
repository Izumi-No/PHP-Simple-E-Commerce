<?php

namespace Izumi\Backend\app\Services\AbacatePay;

/**
 * Verifies AbacatePay webhook signatures.
 *
 * AbacatePay signs the raw request body with HMAC-SHA256 using the webhook
 * secret and sends the base64 digest in the `x-webhook-signature` header.
 */
final class AbacatePayWebhookVerifier
{
    public function __construct(
        private readonly string $secret,
    ) {}

    public static function fromEnv(): self
    {
        return new self((string) (getenv('ABACATE_PAY_WEBHOOK_SECRET') ?: ''));
    }

    public function isConfigured(): bool
    {
        return $this->secret !== '';
    }

    public function verify(string $rawBody, ?string $signature): bool
    {
        if (!$this->isConfigured() || $signature === null || $signature === '') {
            return false;
        }

        $expected = base64_encode(hash_hmac('sha256', $rawBody, $this->secret, true));

        return hash_equals($expected, $signature);
    }
}
