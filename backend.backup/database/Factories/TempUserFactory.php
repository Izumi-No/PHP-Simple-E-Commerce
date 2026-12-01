<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Auth\TempUser;
use Izumi\Backend\app\Shared\Errors\Error;

final class TempUserFactory extends Factory
{
    public static function make(array $attributes = []): TempUser
    {
        $email = $attributes['email'] ?? self::faker()->unique()->safeEmail();
        $password = $attributes['password'] ?? 'Test123!';
        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        $expiration = $attributes['expiration'] ?? date('Y-m-d H:i:s', time() + 3600); // 1 hour

        $tempUser = TempUser::create([
            'email' => $email,
            'password_hash' => $passwordHash,
            'expiration' => $expiration,
        ]);

        if (is_array($tempUser)) {
            $errors = array_map(fn (Error $e) => $e->message, $tempUser);
            throw new \RuntimeException('Failed to create TempUser: ' . implode(', ', $errors));
        }

        return $tempUser;
    }

    public static function makeExpired(array $attributes = []): TempUser
    {
        return self::make(array_merge([
            'expiration' => date('Y-m-d H:i:s', time() - 3600), // 1 hour ago
        ], $attributes));
    }
}