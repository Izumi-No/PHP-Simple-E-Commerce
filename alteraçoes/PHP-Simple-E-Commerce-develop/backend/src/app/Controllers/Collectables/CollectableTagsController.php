<?php

namespace Izumi\Backend\app\Controllers\Collectables;

use Izumi\Backend\app\DTOs\Collectable\CollectableTagRequestDTO;
use Izumi\Backend\app\DTOs\Tag\TagResponseDTO;
use Izumi\Backend\app\Models\Tag\Tag;
use Izumi\Backend\app\Repositories\Collectables\ICollectablesRepository;
use Izumi\Backend\app\Repositories\CollectableTags\ICollectableTagsRepository;
use Izumi\Backend\app\Repositories\Tags\ITagsRepository;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Errors\ValidationError;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use JsonException;

final class CollectableTagsController extends Controller
{
    public function __construct(
        private readonly ICollectablesRepository $collectablesRepository,
        private readonly ITagsRepository $tagsRepository,
        private readonly ICollectableTagsRepository $collectableTagsRepository,
    ) {}

    #[ApiOperation(summary: 'List tags for a collectable', tags: ['collectables'])]
    #[ApiResponse(status: 200, description: 'List of tags', dto: TagResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Collectable ID is required')]
    #[ApiResponse(status: 404, description: 'Collectable not found')]
    public function getTags(Request $request): Response
    {
        $collectableId = $request->params['collectableId'] ?? '';

        if ($collectableId === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        $collectable = $this->collectablesRepository->findById($collectableId);
        if ($collectable === null) {
            return $this->response(['error' => 'Collectable not found'], 404);
        }

        $tags = $this->collectableTagsRepository->findByCollectable($collectableId);

        return $this->response([
            'data' => array_map(fn(Tag $tag) => $tag->toArray(), $tags),
        ]);
    }

    #[ApiOperation(summary: 'Attach a tag to a collectable', request: CollectableTagRequestDTO::class, tags: ['collectables'])]
    #[ApiResponse(status: 201, description: 'Tag attached successfully', dto: TagResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 404, description: 'Collectable or tag not found')]
    #[ApiResponse(status: 403, description: 'Tag does not belong to the collectable\'s shop')]
    #[ApiResponse(status: 422, description: 'Validation error')]
    public function attachTag(Request $request): Response
    {
        $collectableId = $request->params['collectableId'] ?? '';

        if ($collectableId === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $result = $request->validate(CollectableTagRequestDTO::class);
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        if ($result->isInvalid()) {
            return $this->response(['errors' => self::mapValidationErrors($result->errors)], 422);
        }

        $dto = $result->value();

        $collectable = $this->collectablesRepository->findById($collectableId);
        if ($collectable === null) {
            return $this->response(['error' => 'Collectable not found'], 404);
        }

        $tag = $this->tagsRepository->findById($dto->tag_id);
        if ($tag === null) {
            return $this->response(['error' => 'Tag not found'], 404);
        }

        // Verify tag belongs to the same shop as the collectable
        $shop = $this->collectablesRepository->findById($collectableId);
        if ($shop === null || $tag->shop !== $collectable->shop_id) {
            return $this->response(['error' => 'Tag does not belong to the collectable\'s shop'], 403);
        }

        $this->collectableTagsRepository->attach($collectableId, $dto->tag_id);

        return $this->response([
            'message' => 'Tag attached successfully',
            'data' => $tag->toArray(),
        ], 201);
    }

    #[ApiOperation(summary: 'Detach a tag from a collectable', tags: ['collectables'])]
    #[ApiResponse(status: 200, description: 'Tag detached successfully')]
    #[ApiResponse(status: 400, description: 'Collectable ID and Tag ID are required')]
    #[ApiResponse(status: 404, description: 'Collectable or tag not found')]
    public function detachTag(Request $request): Response
    {
        $collectableId = $request->params['collectableId'] ?? '';
        $tagId = $request->params['tagId'] ?? '';

        if ($collectableId === '' || $tagId === '') {
            return $this->response(['error' => 'Collectable ID and Tag ID are required'], 400);
        }

        $collectable = $this->collectablesRepository->findById($collectableId);
        if ($collectable === null) {
            return $this->response(['error' => 'Collectable not found'], 404);
        }

        $tag = $this->tagsRepository->findById($tagId);
        if ($tag === null) {
            return $this->response(['error' => 'Tag not found'], 404);
        }

        $this->collectableTagsRepository->detach($collectableId, $tagId);

        return $this->response(['message' => 'Tag detached successfully']);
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