<?php

declare(strict_types=1);

namespace Tests\Unit\Checkout;

use Izumi\Backend\app\Services\AbacatePay\AbacatePayWebhookVerifier;
use PHPUnit\Framework\TestCase;

final class AbacatePayWebhookVerifierTest extends TestCase
{
    public function testValidSignatureIsAccepted(): void
    {
        $secret = 'super-secret';
        $body = '{"event":"billing.paid"}';
        $signature = base64_encode(hash_hmac('sha256', $body, $secret, true));

        $verifier = new AbacatePayWebhookVerifier($secret);

        $this->assertTrue($verifier->verify($body, $signature));
    }

    public function testTamperedBodyIsRejected(): void
    {
        $secret = 'super-secret';
        $signature = base64_encode(hash_hmac('sha256', '{"event":"billing.paid"}', $secret, true));

        $verifier = new AbacatePayWebhookVerifier($secret);

        $this->assertFalse($verifier->verify('{"event":"billing.paid","amount":1}', $signature));
    }

    public function testMissingSignatureIsRejected(): void
    {
        $verifier = new AbacatePayWebhookVerifier('super-secret');

        $this->assertFalse($verifier->verify('{}', null));
        $this->assertFalse($verifier->verify('{}', ''));
    }

    public function testWithoutSecretNothingIsVerified(): void
    {
        $verifier = new AbacatePayWebhookVerifier('');

        $this->assertFalse($verifier->isConfigured());
        $this->assertFalse($verifier->verify('{}', 'anything'));
    }
}
