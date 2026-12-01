<?php

namespace Izumi\Backend\app\Controllers\Users;

use Izumi\Backend\app\DTOs\User\UserResponseDTO;
use Izumi\Backend\app\Models\Auth\AuthenticationProvider;
use Izumi\Backend\app\Models\Auth\User;
use Izumi\Backend\app\Models\Auth\UserIdentity;
use Izumi\Backend\app\Models\Shop\Shop;
use Izumi\Backend\app\Repositories\Shops\IShopsRepository;
use Izumi\Backend\app\Repositories\UserIdentities\IUserIdentitiesRepository;
use Izumi\Backend\app\Repositories\Users\IUsersRepository;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Auth\SessionResolver;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;

final class UsersController extends Controller
{
    public function __construct(
        private readonly IUsersRepository $users,
        private readonly IUserIdentitiesRepository $identities,
        private readonly IShopsRepository $shops,
        private readonly SessionResolver $resolver,
    ) {}

    #[ApiOperation(summary: 'List registered users (authenticated)', tags: ['users'])]
    #[ApiResponse(status: 200, description: 'List of users', dto: UserResponseDTO::class)]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    public function getAll(Request $request): Response
    {
        $cookieValue = $_COOKIE[SessionResolver::COOKIE_NAME] ?? null;
        if ($this->resolver->resolve($cookieValue) === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $emailByUser = [];
        foreach ($this->identities->findAll() as $identity) {
            if ($identity->provider === AuthenticationProvider::Password && $identity->email !== null) {
                $emailByUser[$identity->user] = $identity->email;
            }
        }

        $shopIdByOwner = [];
        foreach ($this->shops->findAll() as $shop) {
            $shopIdByOwner[$shop->owner] = $shop->id;
        }

        $data = array_map(
            static fn(User $user): array => (new UserResponseDTO(
                id: $user->id,
                name: $user->name,
                nickname: $user->nickname,
                email: $emailByUser[$user->id] ?? null,
                shop_id: $shopIdByOwner[$user->id] ?? null,
                created_at: $user->created_at,
            ))->toArray(),
            $this->users->findAll(),
        );

        return $this->response(['data' => $data]);
    }
}
