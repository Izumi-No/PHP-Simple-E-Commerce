<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Auth\AuthenticationProvider;
use Izumi\Backend\app\Models\Auth\UserIdentity;
use Izumi\Backend\app\Shared\Errors\Error;

final class UserIdentityFactory extends Factory
{
    public static function make(array $attributes = []): UserIdentity
    {
        $userId = $attributes['user_id'] ?? self::faker()->uuid();
        $provider = $attributes['provider'] ?? AuthenticationProvider::Password->value;

        $identity = UserIdentity::create([
            'user' => $userId,
            'provider' => $provider,
            'provider_subject' => $attributes['provider_subject'] ?? null,
            'email' => $attributes['email'] ?? ($provider === 'password' ? self::faker()->unique()->safeEmail() : null),
            'password_hash' => $attributes['password_hash'] ?? ($provider === 'password' ? password_hash('Test123!', PASSWORD_BCRYPT) : null),
        ]);

        if (is_array($identity)) {
            $errors = array_map(fn (Error $e) => $e->message, $identity);
            throw new \RuntimeException('Failed to create UserIdentity: ' . implode(', ', $errors));
        }

        return $identity;
    }

    public static function makePasswordIdentity(string $userId, string $email, string $password = 'Test123!'): UserIdentity
    {
        return self::make([
            'user_id' => $userId,
            'provider' => AuthenticationProvider::Password->value,
            'email' => $email,
            'password_hash' => password_hash($password, PASSWORD_BCRYPT),
        ]);
    }

    public static function makeOIDCIdentity(string $userId, string $providerSubject, ?string $email = null): UserIdentity
    {
        return self::make([
            'user_id' => $userId,
            'provider' => AuthenticationProvider::OpenIDConnect->value,
            'provider_subject' => $providerSubject,
            'email' => $email,
        ]);
    }
}