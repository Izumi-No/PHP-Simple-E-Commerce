<?php

namespace Izumi\Backend\app\Controllers\Impressions;

use Izumi\Backend\app\DTOs\Impression\ImpressionRequestDTO;
use Izumi\Backend\app\DTOs\Impression\ImpressionResponseDTO;
use Izumi\Backend\app\Models\Impression\Impression;
use Izumi\Backend\app\Repositories\Collectables\ICollectablesRepository;
use Izumi\Backend\app\Repositories\Impressions\IImpressionsRepository;
use Izumi\Backend\app\Repositories\Users\IUsersRepository;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Auth\SessionResolver;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Errors\ValidationError;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use JsonException;

final class ImpressionsController extends Controller
{
    public function __construct(
        private readonly IImpressionsRepository $repository,
        private readonly ICollectablesRepository $collectablesRepository,
        private readonly IUsersRepository $usersRepository,
        private readonly SessionResolver $resolver,
    ) {}

    #[ApiOperation(summary: 'Create an impression for a collectable', request: ImpressionRequestDTO::class, tags: ['impressions'])]
    #[ApiResponse(status: 201, description: 'Impression created successfully', dto: ImpressionResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Collectable not found')]
    #[ApiResponse(status: 409, description: 'User already has an impression for this collectable')]
    #[ApiResponse(status: 422, description: 'Invalid impression data')]
    public function create(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $collectableId = $request->params['collectableId'] ?? '';

        if ($collectableId === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        $collectable = $this->collectablesRepository->findById($collectableId);
        if ($collectable === null) {
            return $this->response(['error' => 'Collectable not found'], 404);
        }

        $existing = $this->repository->findByUserAndCollectable($user->id, $collectableId);
        if ($existing !== null) {
            return $this->response(['error' => 'You have already reviewed this collectable'], 409);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $result = $request->validate(ImpressionRequestDTO::class);
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        if ($result->isInvalid()) {
            return $this->response(['errors' => self::mapValidationErrors($result->errors)], 422);
        }

        $dto = $result->value();

        $impression = Impression::create([
            'user_id' => $user->id,
            'collectable_id' => $collectableId,
            'rating' => $dto->rating,
            'content' => $dto->content ?: null,
            'images' => $dto->images,
        ]);

        if (is_array($impression)) {
            return $this->response(['errors' => self::mapErrors($impression)], 422);
        }

        $impression = $this->repository->save($impression);

        return $this->response([
            'message' => 'Impression created successfully',
            'data' => $this->toResponseDTO($impression, $user->nickname),
        ], 201);
    }

    #[ApiOperation(summary: 'List impressions for a collectable', tags: ['impressions'])]
    #[ApiResponse(status: 200, description: 'List of impressions', dto: ImpressionResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Collectable ID is required')]
    public function getByCollectable(Request $request): Response
    {
        $collectableId = $request->params['collectableId'] ?? $request->query['collectable_id'] ?? '';

        if ($collectableId === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        $impressions = $this->repository->findByCollectable($collectableId);

        $userIds = array_map(fn(Impression $i) => $i->user_id, $impressions);
        $users = [];
        foreach ($userIds as $userId) {
            $user = $this->usersRepository->findById($userId);
            if ($user !== null) {
                $users[$userId] = $user->nickname;
            }
        }

        return $this->response([
            'data' => array_map(
                fn(Impression $i) => $this->toResponseDTO($i, $users[$i->user_id] ?? 'Unknown'),
                $impressions
            ),
        ]);
    }

    #[ApiOperation(summary: 'List recent impressions across the marketplace', tags: ['impressions'])]
    #[ApiResponse(status: 200, description: 'Recent impressions', dto: ImpressionResponseDTO::class)]
    public function getRecent(Request $request): Response
    {
        $limit = (int) ($request->query['limit'] ?? 3);
        $limit = max(1, min(12, $limit));

        $impressions = $this->repository->findRecent($limit);
        $users = [];
        $collectables = [];
        $data = [];

        foreach ($impressions as $impression) {
            if (!isset($users[$impression->user_id])) {
                $user = $this->usersRepository->findById($impression->user_id);
                $users[$impression->user_id] = $user?->nickname ?? 'Colecionador';
            }

            if (!isset($collectables[$impression->collectable_id])) {
                $collectables[$impression->collectable_id] = $this->collectablesRepository->findById($impression->collectable_id);
            }

            $collectable = $collectables[$impression->collectable_id];

            $data[] = $this->toResponseDTO($impression, $users[$impression->user_id]) + [
                'collectable_name' => $collectable?->name ?? 'Colecionável',
            ];
        }

        return $this->response(['data' => $data]);
    }

    #[ApiOperation(summary: 'Get the authenticated user\'s impression for a collectable', tags: ['impressions'])]
    #[ApiResponse(status: 200, description: 'User impression', dto: ImpressionResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Collectable ID is required')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Impression not found')]
    public function getMine(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $collectableId = $request->params['collectableId'] ?? $request->query['collectable_id'] ?? '';

        if ($collectableId === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        $impression = $this->repository->findByUserAndCollectable($user->id, $collectableId);

        if ($impression === null) {
            return $this->response(['error' => 'Impression not found'], 404);
        }

        return $this->response(['data' => $this->toResponseDTO($impression, $user->nickname)]);
    }

    #[ApiOperation(summary: 'Update an impression', request: ImpressionRequestDTO::class, tags: ['impressions'])]
    #[ApiResponse(status: 200, description: 'Impression updated successfully', dto: ImpressionResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Impression not found')]
    #[ApiResponse(status: 422, description: 'Invalid impression data')]
    public function update(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Impression ID is required'], 400);
        }

        $impression = $this->repository->findById($id);

        if ($impression === null) {
            return $this->response(['error' => 'Impression not found'], 404);
        }

        if ($impression->user_id !== $user->id) {
            return $this->response(['error' => 'Not authorized to update this impression'], 403);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $data = $request->json();
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        $updateData = [];
        if (isset($data['rating'])) $updateData['rating'] = $data['rating'];
        if (array_key_exists('content', $data)) $updateData['content'] = $data['content'] ?: null;
        if (isset($data['images'])) $updateData['images'] = $data['images'];

        if ($updateData === []) {
            return $this->response(['error' => 'No fields to update'], 400);
        }

        $errors = $impression->update($updateData);

        if ($errors !== []) {
            return $this->response(['errors' => self::mapErrors($errors)], 422);
        }

        $this->repository->update($id, $updateData);

        return $this->response([
            'message' => 'Impression updated successfully',
            'data' => $this->toResponseDTO($impression, $user->nickname),
        ]);
    }

    #[ApiOperation(summary: 'Delete an impression', tags: ['impressions'])]
    #[ApiResponse(status: 200, description: 'Impression deleted successfully')]
    #[ApiResponse(status: 400, description: 'Impression ID is required')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 403, description: 'Not authorized to delete this impression')]
    #[ApiResponse(status: 404, description: 'Impression not found')]
    public function delete(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Impression ID is required'], 400);
        }

        $impression = $this->repository->findById($id);

        if ($impression === null) {
            return $this->response(['error' => 'Impression not found'], 404);
        }

        if ($impression->user_id !== $user->id) {
            return $this->response(['error' => 'Not authorized to delete this impression'], 403);
        }

        $this->repository->delete($id);

        return $this->response(['message' => 'Impression deleted successfully']);
    }

    private function resolveUser(Request $request): ?\Izumi\Backend\app\Models\Auth\User
    {
        $cookieValue = $_COOKIE[SessionResolver::COOKIE_NAME] ?? null;
        return $this->resolver->resolve($cookieValue);
    }

    private function toResponseDTO(Impression $impression, string $reviewerNickname): array
    {
        return [
            'id' => $impression->id,
            'user_id' => $impression->user_id,
            'collectable_id' => $impression->collectable_id,
            'rating' => $impression->rating,
            'content' => $impression->content,
            'images' => $impression->images,
            'reviewer_nickname' => $reviewerNickname,
            'created_at' => $impression->created_at ?? '',
        ];
    }

    /**
     * @param list<ValidationError> $errors
     * @return list<array{field: string, code: string, message: string}>
     */
    private static function mapValidationErrors(array $errors): array
    {
        return array_map(
            static fn(ValidationError $error): array => $error->toArray(),
            $errors
        );
    }

    /**
     * @param list<Error> $errors
     * @return list<array{code: string, message: string}>
     */
    private static function mapErrors(array $errors): array
    {
        return array_map(
            static fn(Error $error): array => $error->toArray(),
            $errors
        );
    }
}