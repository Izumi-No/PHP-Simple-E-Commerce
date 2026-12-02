<?php

namespace Izumi\Backend\app\Controllers\Shipping;

use Izumi\Backend\app\DTOs\Shipping\ShippingQuoteRequestDTO;
use Izumi\Backend\app\DTOs\Shipping\ShippingQuoteResponseDTO;
use Izumi\Backend\app\Repositories\Collectables\ICollectablesRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\ICollectableVariantsRepository;
use Izumi\Backend\app\Services\Shipping\CepLookup;
use Izumi\Backend\app\Services\Shipping\ShippingCalculator;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Errors\ValidationError;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use JsonException;

final class ShippingController extends Controller
{
    public function __construct(
        private readonly ICollectablesRepository $collectablesRepository,
        private readonly ICollectableVariantsRepository $variantsRepository,
        private readonly ShippingCalculator $shippingCalculator,
        private readonly CepLookup $cepLookup,
    ) {}

    #[ApiOperation(summary: 'Simulate shipping (frete) options for a CEP and a list of cart items', request: ShippingQuoteRequestDTO::class, tags: ['shipping'])]
    #[ApiResponse(status: 200, description: 'Shipping quote with the available options', dto: ShippingQuoteResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 404, description: 'Collectable or variant not found')]
    #[ApiResponse(status: 422, description: 'Invalid CEP or items')]
    public function quote(Request $request): Response
    {
        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $result = $request->validate(ShippingQuoteRequestDTO::class);
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        if ($result->isInvalid()) {
            return $this->response(['errors' => self::mapValidationErrors($result->errors)], 422);
        }

        $dto = $result->value();

        $cep = $this->shippingCalculator->normalizeCep($dto->cep);
        if ($cep === null) {
            return $this->response([
                'errors' => [
                    ['field' => 'cep', 'code' => 'INVALID_CEP', 'message' => 'CEP must contain exactly 8 digits.'],
                ],
            ], 422);
        }

        $pricedItems = $this->resolveItems($dto->items);
        if ($pricedItems instanceof Response) {
            return $pricedItems;
        }

        $subtotal = 0.0;
        foreach ($pricedItems as $item) {
            $subtotal += $item['unit_price'] * $item['quantity'];
        }

        $quote = $this->shippingCalculator->quote($cep, $pricedItems, round($subtotal, 2));
        $quote['address'] = $this->cepLookup->lookup($cep);

        return $this->response(['data' => $quote]);
    }

    /**
     * @param array<mixed> $items
     * @return array<int, array{collectable_id: string, variant_id: ?string, quantity: int, unit_price: float, name: string, image: ?string}>|Response
     */
    private function resolveItems(array $items): array|Response
    {
        if ($items === [] || !array_is_list($items)) {
            return $this->response([
                'errors' => [
                    ['field' => 'items', 'code' => 'INVALID_ITEMS', 'message' => 'Items must be a non-empty list.'],
                ],
            ], 422);
        }

        $priced = [];

        foreach ($items as $index => $item) {
            if (!is_array($item) || !isset($item['collectable_id']) || !is_string($item['collectable_id'])) {
                return $this->response([
                    'errors' => [
                        ['field' => "items.{$index}.collectable_id", 'code' => 'REQUIRED', 'message' => 'This field is required.'],
                    ],
                ], 422);
            }

            $quantity = $item['quantity'] ?? 1;
            if (!is_int($quantity) || $quantity < 1) {
                return $this->response([
                    'errors' => [
                        ['field' => "items.{$index}.quantity", 'code' => 'MIN', 'message' => 'Must be greater than or equal to 1.'],
                    ],
                ], 422);
            }

            $collectable = $this->collectablesRepository->findById($item['collectable_id']);
            if ($collectable === null) {
                return $this->response(['error' => "Collectable not found: {$item['collectable_id']}"], 404);
            }

            $variantId = isset($item['variant_id']) && is_string($item['variant_id']) && $item['variant_id'] !== ''
                ? $item['variant_id']
                : null;

            $variant = null;
            if ($variantId !== null) {
                $variant = $this->variantsRepository->findById($variantId);
                if ($variant === null || $variant->collectable_id !== $collectable->id) {
                    return $this->response(['error' => 'Variant not found for this collectable'], 404);
                }
            }

            $unitPrice = $variant?->getEffectivePrice($collectable->price) ?? $collectable->price;

            $priced[] = [
                'collectable_id' => $collectable->id,
                'variant_id' => $variantId,
                'quantity' => $quantity,
                'unit_price' => round((float) $unitPrice, 2),
                'name' => $collectable->name,
                'image' => $collectable->images[0] ?? null,
            ];
        }

        return $priced;
    }

    /**
     * @param list<ValidationError> $errors
     * @return list<array{field: string, code: string, message: string}>
     */
    private static function mapValidationErrors(array $errors): array
    {
        return array_map(
            static fn(ValidationError $error): array => $error->toArray(),
            $errors,
        );
    }
}
