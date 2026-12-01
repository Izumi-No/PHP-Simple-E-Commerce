<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Auth\User;
use Izumi\Backend\app\Models\Auth\Errors\InvalidNameError;
use Izumi\Backend\app\Models\Auth\Errors\InvalidNicknameError;
use Izumi\Backend\app\Shared\Errors\Error;

final class UserFactory extends Factory
{
    public static function make(array $attributes = []): User
    {
        $name = $attributes['name'] ?? self::faker()->unique()->name();
        $nickname = $attributes['nickname'] ?? self::faker()->unique()->userName();

        $user = User::create([
            'name' => $name,
            'nickname' => $nickname,
        ]);

        if (is_array($user)) {
            $errors = array_map(fn (Error $e) => $e->message, $user);
            throw new \RuntimeException('Failed to create User: ' . implode(', ', $errors));
        }

        return $user;
    }

    /**
     * Create a user with a specific email as name (for auth testing).
     */
    public static function makeWithEmail(string $email): User
    {
        $localPart = explode('@', $email)[0];
        $nickname = $localPart . '_' . self::faker()->numberBetween(1000, 9999);

        return self::make([
            'name' => $email,
            'nickname' => $nickname,
        ]);
    }
}