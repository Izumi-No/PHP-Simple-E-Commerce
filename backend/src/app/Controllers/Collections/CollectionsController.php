<?php

namespace Izumi\Backend\app\Controllers\Collections;

use Izumi\Backend\app\DTOs\Collection\CollectionRequestDTO;
use Izumi\Backend\app\DTOs\Collection\CollectionResponseDTO;
use Izumi\Backend\app\Models\Collection\Collection;
use Izumi\Backend\app\Repositories\Collections\ICollectionsRepository;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Errors\ValidationError;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use JsonException;

final class CollectionsController extends Controller
{
    public function __construct(
        private readonly ICollectionsRepository $repository,
    ) {}

    #[ApiOperation(summary: 'Create a new collection', request: CollectionRequestDTO::class, tags: ['collections'])]
    #[ApiResponse(status: 201, description: 'Collection created successfully', dto: CollectionResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 422, description: 'Invalid collection data')]
    public function create(Request $request): Response
    {
        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $result = $request->validate(CollectionRequestDTO::class);
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        if ($result->isInvalid()) {
            return $this->response(['errors' => self::mapValidationErrors($result->errors)], 422);
        }

        $dto = $result->value();

        $collection = Collection::create([
            'name' => $dto->name,
            'description' => $dto->description ?: null,
            'image_url' => $dto->image_url ?: null,
            'franchise' => $dto->franchise ?: null,
            'release_date' => $dto->release_date ?: null,
        ]);

        if (is_array($collection)) {
            return $this->response(['errors' => self::mapErrors($collection)], 422);
        }

        $collection = $this->repository->save($collection);

        return $this->response([
            'message' => 'Collection created successfully',
            'data' => $this->toResponseDTO($collection),
        ], 201);
    }

    #[ApiOperation(summary: 'List all collections', tags: ['collections'])]
    #[ApiResponse(status: 200, description: 'List of collections', dto: CollectionResponseDTO::class)]
    public function getAll(Request $request): Response
    {
        $franchise = $request->query['franchise'] ?? '';

        $collections = $franchise !== ''
            ? $this->repository->findByFranchise($franchise)
            : $this->repository->findAll();

        return $this->response([
            'data' => array_map(fn(Collection $c) => $this->toResponseDTO($c), $collections),
        ]);
    }

    #[ApiOperation(summary: 'Get a single collection by id', tags: ['collections'])]
    #[ApiResponse(status: 200, description: 'Collection found', dto: CollectionResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Collection ID is required')]
    #[ApiResponse(status: 404, description: 'Collection not found')]
    public function getById(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Collection ID is required'], 400);
        }

        $collection = $this->repository->findById($id);

        if ($collection === null) {
            return $this->response(['error' => 'Collection not found'], 404);
        }

        return $this->response(['data' => $this->toResponseDTO($collection)]);
    }

    #[ApiOperation(summary: 'Update an existing collection', request: CollectionRequestDTO::class, tags: ['collections'])]
    #[ApiResponse(status: 200, description: 'Collection updated successfully', dto: CollectionResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 404, description: 'Collection not found')]
    #[ApiResponse(status: 422, description: 'Invalid collection data')]
    public function update(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Collection ID is required'], 400);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $data = $request->json();
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        $collection = $this->repository->findById($id);

        if ($collection === null) {
            return $this->response(['error' => 'Collection not found'], 404);
        }

        $updateData = [];
        if (isset($data['name'])) $updateData['name'] = $data['name'];
        if (array_key_exists('description', $data)) $updateData['description'] = $data['description'] ?: null;
        if (array_key_exists('image_url', $data)) $updateData['image_url'] = $data['image_url'] ?: null;
        if (array_key_exists('franchise', $data)) $updateData['franchise'] = $data['franchise'] ?: null;
        if (array_key_exists('release_date', $data)) $updateData['release_date'] = $data['release_date'] ?: null;

        if ($updateData === []) {
            return $this->response(['error' => 'No fields to update'], 400);
        }

        $errors = $collection->update($updateData);

        if ($errors !== []) {
            return $this->response(['errors' => self::mapErrors($errors)], 422);
        }

        $this->repository->update($id, $updateData);

        return $this->response([
            'message' => 'Collection updated successfully',
            'data' => $this->toResponseDTO($collection),
        ]);
    }

    #[ApiOperation(summary: 'Delete a collection', tags: ['collections'])]
    #[ApiResponse(status: 200, description: 'Collection deleted successfully')]
    #[ApiResponse(status: 400, description: 'Collection ID is required')]
    #[ApiResponse(status: 404, description: 'Collection not found')]
    public function delete(Request $request): Response
    {
        $id = $request->params['id'] ?? '';

        if ($id === '') {
            return $this->response(['error' => 'Collection ID is required'], 400);
        }

        $collection = $this->repository->findById($id);

        if ($collection === null) {
            return $this->response(['error' => 'Collection not found'], 404);
        }

        $this->repository->delete($id);

        return $this->response(['message' => 'Collection deleted successfully']);
    }

    private function toResponseDTO(Collection $collection): array
    {
        return [
            'id' => $collection->id,
            'name' => $collection->name,
            'description' => $collection->description,
            'image_url' => $collection->image_url,
            'franchise' => $collection->franchise,
            'release_date' => $collection->release_date,
            'collectables_count' => 0, // Would need a separate query to populate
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