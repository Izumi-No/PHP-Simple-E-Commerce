<?php

namespace Izumi\Backend\app\Controllers\Collectables;

use Izumi\Backend\app\DTOs\Collectable\CollectableRequestDTO;
use Izumi\Backend\app\DTOs\Collectable\CollectableResponseDTO;
use Izumi\Backend\app\DTOs\Collectable\CollectableCollectionResponseDTO;
use Izumi\Backend\app\DTOs\CollectableVariant\CollectableVariantResponseDTO;
use Izumi\Backend\app\DTOs\Tag\TagResponseDTO;
use Izumi\Backend\app\Models\Collectable\Collectable;
use Izumi\Backend\app\Models\Tag\Tag;
use Izumi\Backend\app\Repositories\Collectables\ICollectablesRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\ICollectableVariantsRepository;
use Izumi\Backend\app\Repositories\CollectableTags\ICollectableTagsRepository;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Errors\ValidationError;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use JsonException;

final class CollectablesController extends Controller
{
    public function __construct(
        private readonly ICollectablesRepository $repository,
        private readonly ICollectableVariantsRepository $variantsRepository,
        private readonly ICollectableTagsRepository $collectableTagsRepository,
    ) {}

    #[ApiOperation(summary: 'Create a new collectable', request: CollectableRequestDTO::class, tags: ['collectables'])]
    #[ApiResponse(status: 201, description: 'Collectable created successfully', dto: CollectableResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 422, description: 'Invalid collectable data')]
    public function create(Request $request): Response
    {
        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $result = $request->validate(CollectableRequestDTO::class);
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        if ($result->isInvalid()) {
            return $this->response(['errors' => self::mapValidationErrors($result->errors)], 422);
        }

        $dto = $result->value();

        $collectable = Collectable::create([
            'shop_id' => $dto->shop_id,
            'collection_id' => $dto->collection_id ?: null,
            'name' => $dto->name,
            'description' => $dto->description,
            'images' => $dto->images,
            'price' => $dto->price,
        ]);

        if (is_array($collectable)) {
            return $this->response(['errors' => self::mapErrors($collectable)], 422);
        }

        $collectable = $this->repository->save($collectable);

        $variants = $this->variantsRepository->findByCollectable($collectable->id);
        $tags = $this->collectableTagsRepository->findByCollectable($collectable->id);

        return $this->response([
            'message' => 'Collectable created successfully',
            'data' => $this->toResponseDTO($collectable, $variants, $tags),
        ], 201);
    }

    #[ApiOperation(summary: 'List all collectables', tags: ['collectables'])]
    #[ApiResponse(status: 200, description: 'List of collectables', dto: CollectableCollectionResponseDTO::class)]
    public function getAll(Request $request): Response
    {
        $shopId = $request->query['shop_id'] ?? '';
        $collectionId = $request->query['collection_id'] ?? '';
        $search = $request->query['search'] ?? '';

        if ($search !== '') {
            $collectables = $this->repository->search($search);
        } elseif ($shopId !== '') {
            $collectables = $this->repository->findByShop($shopId);
        } elseif ($collectionId !== '') {
            $collectables = $this->repository->findByCollection($collectionId);
        } else {
            $collectables = $this->repository->findAll();
        }

        return $this->response([
            'data' => array_map(
                fn(Collectable $c) => $this->toCollectionResponseDTO(
                    $c,
                    $this->variantsRepository->findByCollectable($c->id),
                ),
                $collectables,
            ),
        ]);
    }

    #[ApiOperation(summary: 'Get a single collectable by id with variants', tags: ['collectables'])]
    #[ApiResponse(status: 200, description: 'Collectable found', dto: CollectableResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Collectable ID is required')]
    #[ApiResponse(status: 404, description: 'Collectable not found')]
    public function getById(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        $collectable = $this->repository->findById($id);

        if ($collectable === null) {
            return $this->response(['error' => 'Collectable not found'], 404);
        }

        $variants = $this->variantsRepository->findByCollectable($id);
        $tags = $this->collectableTagsRepository->findByCollectable($id);

        return $this->response(['data' => $this->toResponseDTO($collectable, $variants, $tags)]);
    }

    #[ApiOperation(summary: 'Update an existing collectable', request: CollectableRequestDTO::class, tags: ['collectables'])]
    #[ApiResponse(status: 200, description: 'Collectable updated successfully', dto: CollectableResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 404, description: 'Collectable not found')]
    #[ApiResponse(status: 422, description: 'Invalid collectable data')]
    public function update(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $data = $request->json();
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        $collectable = $this->repository->findById($id);

        if ($collectable === null) {
            return $this->response(['error' => 'Collectable not found'], 404);
        }

        $updateData = [];
        if (isset($data['name'])) $updateData['name'] = $data['name'];
        if (isset($data['description'])) $updateData['description'] = $data['description'];
        if (isset($data['images'])) $updateData['images'] = $data['images'];
        if (isset($data['price'])) $updateData['price'] = $data['price'];
        if (array_key_exists('collection_id', $data)) {
            $updateData['collection_id'] = $data['collection_id'] ?: null;
        }

        if ($updateData === []) {
            return $this->response(['error' => 'No fields to update'], 400);
        }

        $errors = $collectable->update($updateData);

        if ($errors !== []) {
            return $this->response(['errors' => self::mapErrors($errors)], 422);
        }

        $this->repository->update($id, $updateData);

        $variants = $this->variantsRepository->findByCollectable($id);
        $tags = $this->collectableTagsRepository->findByCollectable($id);

        return $this->response([
            'message' => 'Collectable updated successfully',
            'data' => $this->toResponseDTO($collectable, $variants, $tags),
        ]);
    }

    #[ApiOperation(summary: 'Delete a collectable', tags: ['collectables'])]
    #[ApiResponse(status: 200, description: 'Collectable deleted successfully')]
    #[ApiResponse(status: 400, description: 'Collectable ID is required')]
    #[ApiResponse(status: 404, description: 'Collectable not found')]
    public function delete(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        $collectable = $this->repository->findById($id);

        if ($collectable === null) {
            return $this->response(['error' => 'Collectable not found'], 404);
        }

        $this->repository->delete($id);

        return $this->response(['message' => 'Collectable deleted successfully']);
    }

    private function toResponseDTO(Collectable $collectable, array $variants, array $tags): array
    {
        return [
            'id' => $collectable->id,
            'shop_id' => $collectable->shop_id,
            'collection_id' => $collectable->collection_id,
            'name' => $collectable->name,
            'description' => $collectable->description,
            'images' => $collectable->images,
            'price' => $collectable->price,
            'variants' => array_map(fn($v) => $this->variantToArray($v), $variants),
            'tags' => array_map(fn(Tag $tag) => $tag->toArray(), $tags),
        ];
    }

    private function toCollectionResponseDTO(Collectable $collectable, array $variants = []): array
    {
        $primaryImage = $collectable->images[0] ?? '';
        $stock = 0;
        foreach ($variants as $variant) {
            $stock += max(0, (int) $variant->quantity);
        }

        return [
            'id' => $collectable->id,
            'shop_id' => $collectable->shop_id,
            'collection_id' => $collectable->collection_id,
            'name' => $collectable->name,
            'description' => $collectable->description,
            'image' => $primaryImage,
            'price' => $collectable->price,
            'variants_count' => count($variants),
            'stock' => $stock,
        ];
    }

    private function variantToArray(\Izumi\Backend\app\Models\CollectableVariant\CollectableVariant $variant): array
    {
        return [
            'id' => $variant->id,
            'collectable_id' => $variant->collectable_id,
            'name' => $variant->name,
            'condition' => $variant->condition,
            'edition' => $variant->edition,
            'grading' => $variant->grading,
            'price_override' => $variant->price_override,
            'quantity' => $variant->quantity,
            'image_url' => $variant->image_url,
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