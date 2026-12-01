<?php

declare(strict_types=1);

namespace Tests\Unit\Users;

use Izumi\Backend\app\Controllers\Users\UsersController;
use Izumi\Backend\app\Models\Auth\AuthenticationProvider;
use Izumi\Backend\app\Models\Auth\Session;
use Izumi\Backend\app\Models\Auth\User;
use Izumi\Backend\app\Models\Auth\UserIdentity;
use Izumi\Backend\app\Models\Shop\Shop;
use Izumi\Backend\app\Repositories\Sessions\InMemorySessionsRepository;
use Izumi\Backend\app\Repositories\Shops\InMemoryShopsRepository;
use Izumi\Backend\app\Repositories\UserIdentities\InMemoryUserIdentitiesRepository;
use Izumi\Backend\app\Repositories\Users\InMemoryUsersRepository;
use Izumi\Backend\app\Shared\Auth\SessionResolver;
use Izumi\Backend\app\Shared\Request;
use PHPUnit\Framework\TestCase;

final class UsersControllerTest extends TestCase
{
    private InMemoryUsersRepository $users;
    private InMemoryUserIdentitiesRepository $identities;
    private InMemoryShopsRepository $shops;
    private InMemorySessionsRepository $sessions;
    private UsersController $controller;
    private string $authenticatedUserId;

    protected function setUp(): void
    {
        $this->users = new InMemoryUsersRepository();
        $this->identities = new InMemoryUserIdentitiesRepository();
        $this->shops = new InMemoryShopsRepository();
        $this->sessions = new InMemorySessionsRepository();

        $resolver = new SessionResolver($this->sessions, $this->users);
        $this->controller = new UsersController($this->users, $this->identities, $this->shops, $resolver);

        // Create an authenticated user with a session
        $user = User::create(['name' => 'Admin User', 'nickname' => 'admin']);
        if (is_object($user)) {
            $this->users->save($user);
            $session = Session::create([
                'user' => $user->id,
                'expiration' => date('Y-m-d H:i:s', time() + 86400),
            ]);
            $this->sessions->save($session);
            $this->authenticatedUserId = $user->id;
            $_COOKIE[SessionResolver::COOKIE_NAME] = $session->id;
        }
    }

    protected function tearDown(): void
    {
        unset($_COOKIE[SessionResolver::COOKIE_NAME]);
    }

    private function request(string $method, array $body = [], array $params = []): Request
    {
        return new Request(
            method: $method,
            uri: '/users',
            body: json_encode($body),
            params: $params,
        );
    }

    // ── GET /users (list users) ──

    public function testGetAllReturnsAuthenticatedUser(): void
    {
        $response = $this->controller->getAll($this->request('GET'));

        $this->assertSame(200, $response->status);
        $this->assertArrayHasKey('data', $response->body);
        $this->assertIsArray($response->body['data']);
        $this->assertCount(1, $response->body['data']);

        $userData = $response->body['data'][0];
        $this->assertSame('Admin User', $userData['name']);
        $this->assertSame('admin', $userData['nickname']);
        $this->assertNull($userData['shop_id']);
        $this->assertNotNull($userData['created_at']);
    }

    public function testGetAllReturnsMultipleUsers(): void
    {
        // Add another user
        $user2 = User::create(['name' => 'Buyer One', 'nickname' => 'buyer1']);
        if (is_object($user2)) {
            $this->users->save($user2);
        }

        $user3 = User::create(['name' => 'Seller One', 'nickname' => 'seller1']);
        if (is_object($user3)) {
            $this->users->save($user3);
        }

        $response = $this->controller->getAll($this->request('GET'));

        $this->assertSame(200, $response->status);
        $this->assertCount(3, $response->body['data']);
    }

    public function testGetAllReturnsEmailFromPasswordIdentity(): void
    {
        // Add a user with password identity
        $user2 = User::create(['name' => 'Buyer Two', 'nickname' => 'buyer2']);
        if (is_object($user2)) {
            $this->users->save($user2);

            $identity = UserIdentity::create([
                'user' => $user2->id,
                'provider' => AuthenticationProvider::Password->value,
                'email' => 'buyer2@example.com',
                'password_hash' => password_hash('secret', PASSWORD_BCRYPT),
            ]);
            if (is_object($identity)) {
                $this->identities->save($identity);
            }
        }

        $response = $this->controller->getAll($this->request('GET'));

        $this->assertSame(200, $response->status);
        $emails = array_column($response->body['data'], 'email');
        $this->assertContains('buyer2@example.com', $emails);
    }

    public function testGetAllReturnsShopIdForShopOwners(): void
    {
        // Create a shop for the admin user
        $shop = Shop::create([
            'name' => 'Admin Shop',
            'owner' => $this->authenticatedUserId,
        ]);
        if (is_object($shop)) {
            $this->shops->save($shop);
        }

        $response = $this->controller->getAll($this->request('GET'));

        $this->assertSame(200, $response->status);
        $adminData = array_filter($response->body['data'], fn($u) => $u['id'] === $this->authenticatedUserId);
        $adminData = array_values($adminData);
        $this->assertCount(1, $adminData);
        $this->assertSame($shop->id, $adminData[0]['shop_id']);
    }

    public function testGetAllRejectsUnauthenticated(): void
    {
        unset($_COOKIE[SessionResolver::COOKIE_NAME]);

        $response = $this->controller->getAll($this->request('GET'));

        $this->assertSame(401, $response->status);
        $this->assertSame('Not authenticated', $response->body['error']);
    }
}