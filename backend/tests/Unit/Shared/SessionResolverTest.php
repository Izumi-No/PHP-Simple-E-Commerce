<?php

declare(strict_types=1);

namespace Tests\Unit\Shared;

use Izumi\Backend\app\Models\Auth\Session;
use Izumi\Backend\app\Models\Auth\User;
use Izumi\Backend\app\Repositories\Sessions\InMemorySessionsRepository;
use Izumi\Backend\app\Repositories\Users\InMemoryUsersRepository;
use Izumi\Backend\app\Shared\Auth\SessionResolver;
use PHPUnit\Framework\TestCase;

final class SessionResolverTest extends TestCase
{
    private InMemorySessionsRepository $sessions;
    private InMemoryUsersRepository $users;
    private SessionResolver $resolver;

    protected function setUp(): void
    {
        $this->sessions = new InMemorySessionsRepository();
        $this->users = new InMemoryUsersRepository();
        $this->resolver = new SessionResolver($this->sessions, $this->users);
    }

    public function testResolvesUserForValidSession(): void
    {
        $user = $this->users->save(User::create([
            'name' => 'Jane',
            'nickname' => 'jane_1234',
        ]));

        $session = $this->sessions->save(Session::create([
            'user' => $user->id,
            'expiration' => (new \DateTimeImmutable('+1 hour'))->format('Y-m-d H:i:s'),
            'created_at' => date('Y-m-d H:i:s'),
        ]));

        $resolved = $this->resolver->resolve($session->id);

        self::assertNotNull($resolved);
        self::assertSame($user->id, $resolved->id);
    }

    public function testReturnsNullForMissingCookie(): void
    {
        self::assertNull($this->resolver->resolve(null));
        self::assertNull($this->resolver->resolve(''));
    }

    public function testReturnsNullForMalformedCookieWithoutHittingRepository(): void
    {
        self::assertNull($this->resolver->resolve('invalid-id'));
        self::assertNull($this->resolver->resolve('not-a-uuid-at-all'));
        self::assertNull($this->resolver->resolve("'; DROP TABLE sessions; --"));
    }

    public function testReturnsNullForUnknownSession(): void
    {
        self::assertNull($this->resolver->resolve('123e4567-e89b-42d3-a456-426614174000'));
    }

    public function testReturnsNullForExpiredSession(): void
    {
        $user = $this->users->save(User::create([
            'name' => 'Jane',
            'nickname' => 'jane_1234',
        ]));

        $session = $this->sessions->save(Session::create([
            'user' => $user->id,
            'expiration' => (new \DateTimeImmutable('-1 hour'))->format('Y-m-d H:i:s'),
            'created_at' => date('Y-m-d H:i:s'),
        ]));

        self::assertNull($this->resolver->resolve($session->id));
    }

    public function testReturnsNullWhenUserNoLongerExists(): void
    {
        $session = $this->sessions->save(Session::create([
            'user' => '123e4567-e89b-42d3-a456-426614174000',
            'expiration' => (new \DateTimeImmutable('+1 hour'))->format('Y-m-d H:i:s'),
            'created_at' => date('Y-m-d H:i:s'),
        ]));

        self::assertNull($this->resolver->resolve($session->id));
    }
}
