<?php

namespace Izumi\Backend\app\Controllers\CollectableVariants;

use Izumi\Backend\app\DTOs\CollectableVariant\CollectableVariantRequestDTO;
use Izumi\Backend\app\DTOs\CollectableVariant\CollectableVariantResponseDTO;
use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;
use Izumi\Backend\app\Repositories\Collectables\ICollectablesRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\ICollectableVariantsRepository;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Errors\ValidationError;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use JsonException;

final class CollectableVariantsController extends Controller
{
    public function __construct(
        private readonly ICollectableVariantsRepository $repository,
        private readonly ICollectablesRepository $collectablesRepository,
    ) {}

    #[ApiOperation(summary: 'Create a new variant for a collectable', request: CollectableVariantRequestDTO::class, tags: ['collectable-variants'])]
    #[ApiResponse(status: 201, description: 'Variant created successfully', dto: CollectableVariantResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body or collectable not found')]
    #[ApiResponse(status: 404, description: 'Collectable not found')]
    #[ApiResponse(status: 422, description: 'Invalid variant data')]
    public function create(Request $request): Response
    {
        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $result = $request->validate(CollectableVariantRequestDTO::class);
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        if ($result->isInvalid()) {
            return $this->response(['errors' => self::mapValidationErrors($result->errors)], 422);
        }

        $dto = $result->value();

        $collectable = $this->collectablesRepository->findById($dto->collectable_id);
        if ($collectable === null) {
            return $this->response(['error' => 'Collectable not found'], 404);
        }

        $variant = CollectableVariant::create([
            'collectable_id' => $dto->collectable_id,
            'name' => $dto->name,
            'condition' => $dto->condition,
            'edition' => $dto->edition ?: null,
            'grading' => $dto->grading ?: null,
            'price_override' => $dto->price_override > 0 ? $dto->price_override : null,
            'quantity' => $dto->quantity,
            'image_url' => $dto->image_url ?: null,
        ]);

        if (is_array($variant)) {
            return $this->response(['errors' => self::mapErrors($variant)], 422);
        }

        $variant = $this->repository->save($variant);

        return $this->response([
            'message' => 'Variant created successfully',
            'data' => $this->toResponseDTO($variant),
        ], 201);
    }

    #[ApiOperation(summary: 'List all variants for a collectable', tags: ['collectable-variants'])]
    #[ApiResponse(status: 200, description: 'List of variants', dto: CollectableVariantResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Collectable ID is required')]
    public function getByCollectable(Request $request): Response
    {
        $collectableId = $request->params['collectableId'] ?? $request->query['collectable_id'] ?? '';

        if ($collectableId === '') {
            return $this->response(['error' => 'Collectable ID is required'], 400);
        }

        $variants = $this->repository->findByCollectable($collectableId);

        return $this->response([
            'data' => array_map(fn(CollectableVariant $v) => $this->toResponseDTO($v), $variants),
        ]);
    }

    #[ApiOperation(summary: 'Get a single variant by id', tags: ['collectable-variants'])]
    #[ApiResponse(status: 200, description: 'Variant found', dto: CollectableVariantResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Variant ID is required')]
    #[ApiResponse(status: 404, description: 'Variant not found')]
    public function getById(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Variant ID is required'], 400);
        }

        $variant = $this->repository->findById($id);

        if ($variant === null) {
            return $this->response(['error' => 'Variant not found'], 404);
        }

        return $this->response(['data' => $this->toResponseDTO($variant)]);
    }

    #[ApiOperation(summary: 'Update an existing variant', request: CollectableVariantRequestDTO::class, tags: ['collectable-variants'])]
    #[ApiResponse(status: 200, description: 'Variant updated successfully', dto: CollectableVariantResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 404, description: 'Variant not found')]
    #[ApiResponse(status: 422, description: 'Invalid variant data')]
    public function update(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Variant ID is required'], 400);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $data = $request->json();
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        $variant = $this->repository->findById($id);

        if ($variant === null) {
            return $this->response(['error' => 'Variant not found'], 404);
        }

        $updateData = [];
        if (isset($data['name'])) $updateData['name'] = $data['name'];
        if (isset($data['condition'])) $updateData['condition'] = $data['condition'];
        if (isset($data['edition'])) $updateData['edition'] = $data['edition'];
        if (isset($data['grading'])) $updateData['grading'] = $data['grading'];
        if (isset($data['price_override'])) $updateData['price_override'] = $data['price_override'] > 0 ? $data['price_override'] : null;
        if (isset($data['quantity'])) $updateData['quantity'] = $data['quantity'];
        if (isset($data['image_url'])) $updateData['image_url'] = $data['image_url'];

        if ($updateData === []) {
            return $this->response(['error' => 'No fields to update'], 400);
        }

        $errors = $variant->update($updateData);

        if ($errors !== []) {
            return $this->response(['errors' => self::mapErrors($errors)], 422);
        }

        $this->repository->update($id, $updateData);

        return $this->response([
            'message' => 'Variant updated successfully',
            'data' => $this->toResponseDTO($variant),
        ]);
    }

    #[ApiOperation(summary: 'Delete a variant', tags: ['collectable-variants'])]
    #[ApiResponse(status: 200, description: 'Variant deleted successfully')]
    #[ApiResponse(status: 400, description: 'Variant ID is required')]
    #[ApiResponse(status: 404, description: 'Variant not found')]
    public function delete(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Variant ID is required'], 400);
        }

        $variant = $this->repository->findById($id);

        if ($variant === null) {
            return $this->response(['error' => 'Variant not found'], 404);
        }

        $this->repository->delete($id);

        return $this->response(['message' => 'Variant deleted successfully']);
    }

    private function toResponseDTO(CollectableVariant $variant): array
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