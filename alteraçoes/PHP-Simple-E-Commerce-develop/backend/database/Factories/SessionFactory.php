<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Auth\Session;
use Izumi\Backend\app\Shared\Errors\Error;

final class SessionFactory extends Factory
{
    public static function make(array $attributes = []): Session
    {
        $userId = $attributes['user_id'] ?? self::faker()->uuid();
        $hours = $attributes['hours'] ?? 24;
        $expiration = new \DateTimeImmutable('+' . $hours . ' hours');
        $createdAt = $attributes['created_at'] ?? new \DateTimeImmutable();

        $session = Session::create([
            'user' => $userId,
            'expiration' => $expiration->format('Y-m-d H:i:s'),
            'created_at' => $createdAt->format('Y-m-d H:i:s'),
        ]);

        if (is_array($session)) {
            $errors = array_map(fn (Error $e) => $e->message, $session);
            throw new \RuntimeException('Failed to create Session: ' . implode(', ', $errors));
        }

        return $session;
    }

    public static function makeExpired(string $userId): Session
    {
        return self::make([
            'user_id' => $userId,
            'hours' => -1, // Expired
            'created_at' => new \DateTimeImmutable('-2 hours'),
        ]);
    }
}