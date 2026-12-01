<?php

namespace Izumi\Backend\app\Controllers\CollectableLists;

use Izumi\Backend\app\DTOs\CollectableList\CollectableListItemRequestDTO;
use Izumi\Backend\app\DTOs\CollectableList\CollectableListItemResponseDTO;
use Izumi\Backend\app\DTOs\CollectableList\CollectableListResponseDTO;
use Izumi\Backend\app\Models\CollectableList\CollectableList;
use Izumi\Backend\app\Models\CollectableListItem\CollectableListItem;
use Izumi\Backend\app\Models\Collectable\Collectable;
use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;
use Izumi\Backend\app\Repositories\Collectables\ICollectablesRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\ICollectableVariantsRepository;
use Izumi\Backend\app\Repositories\CollectableLists\ICollectableListsRepository;
use Izumi\Backend\app\Repositories\CollectableListItems\ICollectableListItemsRepository;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Auth\SessionResolver;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Errors\ValidationError;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use JsonException;

final class CollectableListsController extends Controller
{
    public function __construct(
        private readonly ICollectableListsRepository $listsRepository,
        private readonly ICollectableListItemsRepository $itemsRepository,
        private readonly ICollectablesRepository $collectablesRepository,
        private readonly ICollectableVariantsRepository $variantsRepository,
        private readonly SessionResolver $resolver,
    ) {}

    private function getOrCreateList(string $userId, string $type): CollectableList
    {
        $list = $this->listsRepository->findByUserAndType($userId, $type);
        if ($list === null) {
            $list = CollectableList::create(['user_id' => $userId, 'type' => $type]);
            if (is_array($list)) {
                throw new \RuntimeException('Failed to create list');
            }
            $list = $this->listsRepository->save($list);
        }
        return $list;
    }

    #[ApiOperation(summary: 'Get the authenticated user\'s cart', tags: ['collectable-lists'])]
    #[ApiResponse(status: 200, description: 'User cart', dto: CollectableListResponseDTO::class)]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    public function getCart(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        return $this->getListResponse($user->id, 'cart');
    }

    #[ApiOperation(summary: 'Get the authenticated user\'s wishlist', tags: ['collectable-lists'])]
    #[ApiResponse(status: 200, description: 'User wishlist', dto: CollectableListResponseDTO::class)]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    public function getWishlist(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        return $this->getListResponse($user->id, 'wishlist');
    }

    #[ApiOperation(summary: 'Add item to cart', request: CollectableListItemRequestDTO::class, tags: ['collectable-lists'])]
    #[ApiResponse(status: 201, description: 'Item added to cart', dto: CollectableListItemResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Collectable or variant not found')]
    #[ApiResponse(status: 422, description: 'Invalid item data')]
    public function addToCart(Request $request): Response
    {
        return $this->addItem($request, 'cart');
    }

    #[ApiOperation(summary: 'Add item to wishlist', request: CollectableListItemRequestDTO::class, tags: ['collectable-lists'])]
    #[ApiResponse(status: 201, description: 'Item added to wishlist', dto: CollectableListItemResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Collectable or variant not found')]
    #[ApiResponse(status: 422, description: 'Invalid item data')]
    public function addToWishlist(Request $request): Response
    {
        return $this->addItem($request, 'wishlist');
    }

    #[ApiOperation(summary: 'Update item quantity in cart', tags: ['collectable-lists'])]
    #[ApiResponse(status: 200, description: 'Item updated', dto: CollectableListItemResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Item not found')]
    #[ApiResponse(status: 422, description: 'Invalid quantity')]
    public function updateCartItem(Request $request): Response
    {
        return $this->updateItem($request, 'cart');
    }

    #[ApiOperation(summary: 'Update item in wishlist', tags: ['collectable-lists'])]
    #[ApiResponse(status: 200, description: 'Item updated', dto: CollectableListItemResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Item not found')]
    #[ApiResponse(status: 422, description: 'Invalid quantity')]
    public function updateWishlistItem(Request $request): Response
    {
        return $this->updateItem($request, 'wishlist');
    }

    #[ApiOperation(summary: 'Remove item from cart', tags: ['collectable-lists'])]
    #[ApiResponse(status: 200, description: 'Item removed from cart')]
    #[ApiResponse(status: 400, description: 'Item ID is required')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Item not found')]
    public function removeFromCart(Request $request): Response
    {
        return $this->removeItem($request, 'cart');
    }

    #[ApiOperation(summary: 'Remove item from wishlist', tags: ['collectable-lists'])]
    #[ApiResponse(status: 200, description: 'Item removed from wishlist')]
    #[ApiResponse(status: 400, description: 'Item ID is required')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 404, description: 'Item not found')]
    public function removeFromWishlist(Request $request): Response
    {
        return $this->removeItem($request, 'wishlist');
    }

    #[ApiOperation(summary: 'Clear cart', tags: ['collectable-lists'])]
    #[ApiResponse(status: 200, description: 'Cart cleared')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    public function clearCart(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $list = $this->listsRepository->findByUserAndType($user->id, 'cart');
        if ($list !== null) {
            $items = $this->itemsRepository->findByList($list->id);
            foreach ($items as $item) {
                $this->itemsRepository->delete($item->id);
            }
        }

        return $this->response(['message' => 'Cart cleared successfully']);
    }

    private function addItem(Request $request, string $type): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $result = $request->validate(CollectableListItemRequestDTO::class);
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

        $variantId = $dto->variant_id !== null && $dto->variant_id !== '' ? $dto->variant_id : null;
        $variant = null;
        if ($variantId !== null) {
            $variant = $this->variantsRepository->findById($variantId);
            if ($variant === null || $variant->collectable_id !== $dto->collectable_id) {
                return $this->response(['error' => 'Variant not found for this collectable'], 404);
            }
        }

        $list = $this->getOrCreateList($user->id, $type);

        $existing = $this->itemsRepository->findByListAndCollectableAndVariant($list->id, $dto->collectable_id, $variantId);
        if ($existing !== null) {
            $newQuantity = $existing->quantity + $dto->quantity;
            $errors = $existing->update(['quantity' => $newQuantity]);
            if ($errors !== []) {
                return $this->response(['errors' => self::mapErrors($errors)], 422);
            }
            $this->itemsRepository->update($existing->id, ['quantity' => $newQuantity]);
            return $this->response([
                'message' => 'Item quantity updated',
                'data' => $this->toItemResponseDTO($existing, $collectable, $variant),
            ]);
        }

        $item = CollectableListItem::create([
            'list_id' => $list->id,
            'collectable_id' => $dto->collectable_id,
            'variant_id' => $variantId,
            'quantity' => $dto->quantity,
        ]);

        if (is_array($item)) {
            return $this->response(['errors' => self::mapErrors($item)], 422);
        }

        $item = $this->itemsRepository->save($item);

        return $this->response([
            'message' => 'Item added to ' . $type,
            'data' => $this->toItemResponseDTO($item, $collectable, $variant),
        ], 201);
    }

    private function updateItem(Request $request, string $type): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $itemId = $request->params['itemId'] ?? '';

        if ($itemId === '') {
            return $this->response(['error' => 'Item ID is required'], 400);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $data = $request->json();
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        $item = $this->itemsRepository->findById($itemId);
        if ($item === null) {
            return $this->response(['error' => 'Item not found'], 404);
        }

        $list = $this->listsRepository->findById($item->list_id);
        if ($list === null || $list->user_id !== $user->id || $list->type !== $type) {
            return $this->response(['error' => 'Not authorized to update this item'], 403);
        }

        $updateData = [];
        if (isset($data['quantity'])) $updateData['quantity'] = $data['quantity'];
        if (array_key_exists('variant_id', $data)) $updateData['variant_id'] = $data['variant_id'] ?: null;

        if ($updateData === []) {
            return $this->response(['error' => 'No fields to update'], 400);
        }

        $errors = $item->update($updateData);
        if ($errors !== []) {
            return $this->response(['errors' => self::mapErrors($errors)], 422);
        }

        $this->itemsRepository->update($itemId, $updateData);

        $collectable = $this->collectablesRepository->findById($item->collectable_id);
        $variant = $item->variant_id ? $this->variantsRepository->findById($item->variant_id) : null;

        return $this->response([
            'message' => 'Item updated successfully',
            'data' => $this->toItemResponseDTO($item, $collectable, $variant),
        ]);
    }

    private function removeItem(Request $request, string $type): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $itemId = $request->params['itemId'] ?? '';

        if ($itemId === '') {
            return $this->response(['error' => 'Item ID is required'], 400);
        }

        $item = $this->itemsRepository->findById($itemId);
        if ($item === null) {
            return $this->response(['error' => 'Item not found'], 404);
        }

        $list = $this->listsRepository->findById($item->list_id);
        if ($list === null || $list->user_id !== $user->id || $list->type !== $type) {
            return $this->response(['error' => 'Not authorized to remove this item'], 403);
        }

        $this->itemsRepository->delete($itemId);

        return $this->response(['message' => 'Item removed from ' . $type]);
    }

    private function getListResponse(string $userId, string $type): Response
    {
        $list = $this->listsRepository->findByUserAndType($userId, $type);
        if ($list === null) {
            return $this->response([
                'data' => [
                    'id' => '',
                    'user_id' => $userId,
                    'type' => $type,
                    'items' => [],
                    'total_items' => 0,
                    'total_price' => 0.0,
                ],
            ]);
        }

        $items = $this->itemsRepository->findByList($list->id);
        $itemResponses = [];
        $totalPrice = 0.0;

        foreach ($items as $item) {
            $collectable = $this->collectablesRepository->findById($item->collectable_id);
            $variant = $item->variant_id ? $this->variantsRepository->findById($item->variant_id) : null;

            if ($collectable === null) continue;

            $effectivePrice = $variant?->getEffectivePrice($collectable->price) ?? $collectable->price;
            $totalPrice += $effectivePrice * $item->quantity;

            $itemResponses[] = $this->toItemResponseDTO($item, $collectable, $variant, $effectivePrice);
        }

        return $this->response([
            'data' => [
                'id' => $list->id,
                'user_id' => $list->user_id,
                'type' => $list->type,
                'items' => $itemResponses,
                'total_items' => count($itemResponses),
                'total_price' => $type === 'cart' ? $totalPrice : 0.0,
            ],
        ]);
    }

    private function resolveUser(Request $request): ?\Izumi\Backend\app\Models\Auth\User
    {
        $cookieValue = $_COOKIE[SessionResolver::COOKIE_NAME] ?? null;
        return $this->resolver->resolve($cookieValue);
    }

    private function toItemResponseDTO(CollectableListItem $item, ?Collectable $collectable, ?CollectableVariant $variant, ?float $effectivePrice = null): array
    {
        if ($collectable === null) {
            return [];
        }

        $variantName = null;
        $variantCondition = null;
        $variantPriceOverride = null;
        $variantImage = null;

        if ($variant !== null) {
            $variantName = $variant->name;
            $variantCondition = $variant->condition;
            $variantPriceOverride = $variant->price_override;
            $variantImage = $variant->image_url;
        }

        $price = $effectivePrice ?? $variant?->getEffectivePrice($collectable->price) ?? $collectable->price;

        return [
            'id' => $item->id,
            'collectable_id' => $item->collectable_id,
            'variant_id' => $item->variant_id,
            'quantity' => $item->quantity,
            'collectable_name' => $collectable->name,
            'collectable_image' => $collectable->images[0] ?? '',
            'collectable_price' => $collectable->price,
            'variant_name' => $variantName,
            'variant_condition' => $variantCondition,
            'variant_price_override' => $variantPriceOverride,
            'effective_price' => $price,
            'variant_image' => $variantImage,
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