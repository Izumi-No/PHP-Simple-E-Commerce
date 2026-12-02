<?php

namespace Izumi\Backend\app\Controllers\Checkout;

use Izumi\Backend\app\DTOs\Checkout\CheckoutAddressDTO;
use Izumi\Backend\app\DTOs\Checkout\CheckoutCreateRequestDTO;
use Izumi\Backend\app\DTOs\Checkout\CheckoutCustomerDTO;
use Izumi\Backend\app\DTOs\Checkout\CheckoutResponseDTO;
use Izumi\Backend\app\Models\Order\Order;
use Izumi\Backend\app\Repositories\CollectableListItems\ICollectableListItemsRepository;
use Izumi\Backend\app\Repositories\CollectableLists\ICollectableListsRepository;
use Izumi\Backend\app\Repositories\Collectables\ICollectablesRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\ICollectableVariantsRepository;
use Izumi\Backend\app\Repositories\Orders\IOrdersRepository;
use Izumi\Backend\app\Services\AbacatePay\AbacatePayException;
use Izumi\Backend\app\Services\AbacatePay\AbacatePayWebhookVerifier;
use Izumi\Backend\app\Services\AbacatePay\IAbacatePayClient;
use Izumi\Backend\app\Services\Shipping\ShippingCalculator;
use Izumi\Backend\app\Shared\Attributes\ApiOperation;
use Izumi\Backend\app\Shared\Attributes\ApiResponse;
use Izumi\Backend\app\Shared\Auth\SessionResolver;
use Izumi\Backend\app\Shared\Controller;
use Izumi\Backend\app\Shared\Errors\Error;
use Izumi\Backend\app\Shared\Errors\ValidationError;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use Izumi\Backend\app\Shared\Validation\DTOValidator;
use JsonException;

final class CheckoutController extends Controller
{
    /** Events that mean "the payment is done". */
    private const PAID_EVENTS = [
        'billing.paid',
        'transparent.completed',
        'checkout.completed',
    ];

    private const PIX_EXPIRY_SECONDS = 3600;

    public function __construct(
        private readonly IOrdersRepository $ordersRepository,
        private readonly ICollectableListsRepository $listsRepository,
        private readonly ICollectableListItemsRepository $itemsRepository,
        private readonly ICollectablesRepository $collectablesRepository,
        private readonly ICollectableVariantsRepository $variantsRepository,
        private readonly ShippingCalculator $shippingCalculator,
        private readonly IAbacatePayClient $abacatePay,
        private readonly AbacatePayWebhookVerifier $webhookVerifier,
        private readonly SessionResolver $resolver,
    ) {}

    #[ApiOperation(summary: 'Create an order and its AbacatePay PIX checkout', request: CheckoutCreateRequestDTO::class, tags: ['checkout'])]
    #[ApiResponse(status: 201, description: 'Order created with the PIX QR code', dto: CheckoutResponseDTO::class)]
    #[ApiResponse(status: 400, description: 'Invalid request body')]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 422, description: 'Empty cart or invalid data')]
    #[ApiResponse(status: 502, description: 'Payment provider rejected the request')]
    #[ApiResponse(status: 503, description: 'Payments are not configured')]
    public function create(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $result = $request->validate(CheckoutCreateRequestDTO::class);
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        if ($result->isInvalid()) {
            return $this->response(['errors' => self::mapValidationErrors($result->errors)], 422);
        }

        $dto = $result->value();
        $validator = new DTOValidator();

        $customerResult = $validator->validate(CheckoutCustomerDTO::class, $dto->customer);
        if ($customerResult->isInvalid()) {
            return $this->response([
                'errors' => self::mapPrefixedValidationErrors($customerResult->errors, 'customer'),
            ], 422);
        }
        $customer = $customerResult->value();

        $address = null;
        $cep = '00000000';

        if ($dto->address !== null) {
            $addressResult = $validator->validate(CheckoutAddressDTO::class, $dto->address);
            if ($addressResult->isInvalid()) {
                return $this->response([
                    'errors' => self::mapPrefixedValidationErrors($addressResult->errors, 'address'),
                ], 422);
            }
            $address = $addressResult->value();

            $normalizedCep = $this->shippingCalculator->normalizeCep($address->zip_code);
            if ($normalizedCep === null) {
                return $this->response([
                    'errors' => [
                        ['field' => 'address.zip_code', 'code' => 'INVALID_CEP', 'message' => 'CEP must contain exactly 8 digits.'],
                    ],
                ], 422);
            }
            $cep = $normalizedCep;
        } elseif ($dto->shipping_method !== ShippingCalculator::METHOD_PICKUP) {
            return $this->response([
                'errors' => [
                    ['field' => 'address', 'code' => 'REQUIRED', 'message' => 'Address is required for delivery.'],
                ],
            ], 422);
        }

        $cartItems = $this->resolveCartItems($user->id);
        if ($cartItems instanceof Response) {
            return $cartItems;
        }

        $subtotal = 0.0;
        foreach ($cartItems as $item) {
            $subtotal += $item['unit_price'] * $item['quantity'];
        }
        $subtotal = round($subtotal, 2);

        $option = $this->shippingCalculator->priceOption(
            cep: $cep,
            method: $dto->shipping_method,
            items: $cartItems,
            subtotal: $subtotal,
        );

        if ($option === null) {
            return $this->response([
                'errors' => [
                    ['field' => 'shipping_method', 'code' => 'INVALID_SHIPPING_METHOD', 'message' => 'Unknown shipping method.'],
                ],
            ], 422);
        }

        if (!$this->abacatePay->isConfigured()) {
            return $this->response(['error' => 'Payments are not configured on the server.'], 503);
        }

        $shippingPrice = (float) $option['price'];
        $total = round($subtotal + $shippingPrice, 2);

        $order = Order::create([
            'user_id' => $user->id,
            'items' => $cartItems,
            'customer' => [
                'name' => $customer->name,
                'email' => $customer->email,
                'tax_id' => self::onlyDigits($customer->tax_id),
                'cellphone' => self::onlyDigits($customer->cellphone),
            ],
            'shipping' => [
                'method' => $option['id'],
                'name' => $option['name'],
                'cep' => $cep,
                'price' => $shippingPrice,
                'prazo_dias' => $option['prazo_dias'],
                'prazo_label' => $option['prazo_label'],
                'address' => $address?->toArray(),
            ],
            'subtotal' => $subtotal,
            'shipping_price' => $shippingPrice,
            'total' => $total,
        ]);

        if (is_array($order)) {
            return $this->response(['errors' => self::mapErrors($order)], 422);
        }

        $order = $this->ordersRepository->save($order);

        try {
            $payment = $this->abacatePay->createPixQrCode([
                'amount' => (int) round($total * 100),
                'expiresIn' => self::PIX_EXPIRY_SECONDS,
                'description' => 'Pedido Doceiro ' . $order->id,
                'externalId' => $order->id,
                'customer' => [
                    'name' => $customer->name,
                    'cellphone' => self::onlyDigits($customer->cellphone),
                    'email' => $customer->email,
                    'taxId' => self::onlyDigits($customer->tax_id),
                ],
                'metadata' => [
                    'order_id' => $order->id,
                    'source' => 'doceiro',
                ],
            ]);
        } catch (AbacatePayException $e) {
            $this->ordersRepository->update($order->id, ['status' => Order::STATUS_CANCELLED]);
            return $this->response(['error' => 'Payment could not be created: ' . $e->getMessage()], 502);
        }

        $pix = $payment['data'] ?? [];

        $this->ordersRepository->update($order->id, [
            'payment_id' => $pix['id'] ?? null,
            'payment_status' => $pix['status'] ?? null,
            'pix_br_code' => $pix['brCode'] ?? null,
            'pix_br_code_base64' => $pix['brCodeBase64'] ?? null,
            'pix_expires_at' => self::toTimestamp($pix['expiresAt'] ?? null),
        ]);

        $order->update([
            'payment_id' => $pix['id'] ?? null,
            'payment_status' => $pix['status'] ?? null,
            'pix_br_code' => $pix['brCode'] ?? null,
            'pix_br_code_base64' => $pix['brCodeBase64'] ?? null,
            'pix_expires_at' => self::toTimestamp($pix['expiresAt'] ?? null),
        ]);

        return $this->response([
            'message' => 'Checkout created successfully',
            'data' => $this->toResponse($order),
        ], 201);
    }

    #[ApiOperation(summary: 'Get an order and refresh its payment status', tags: ['checkout'])]
    #[ApiResponse(status: 200, description: 'Order with the current payment status', dto: CheckoutResponseDTO::class)]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 403, description: 'Order belongs to another user')]
    #[ApiResponse(status: 404, description: 'Order not found')]
    public function get(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $order = $this->findOwnedOrder($request, $user->id);
        if ($order instanceof Response) {
            return $order;
        }

        $this->refreshPaymentStatus($order);

        return $this->response(['data' => $this->toResponse($order)]);
    }

    #[ApiOperation(summary: 'List the orders of the authenticated user', tags: ['checkout'])]
    #[ApiResponse(status: 200, description: 'Orders list', dto: CheckoutResponseDTO::class)]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    public function list(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $orders = array_map(
            fn(Order $order): array => $this->toResponse($order),
            $this->ordersRepository->findByUser($user->id),
        );

        return $this->response(['data' => $orders]);
    }

    #[ApiOperation(summary: 'Cancel a pending order', tags: ['checkout'])]
    #[ApiResponse(status: 200, description: 'Order cancelled', dto: CheckoutResponseDTO::class)]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 403, description: 'Order belongs to another user')]
    #[ApiResponse(status: 404, description: 'Order not found')]
    #[ApiResponse(status: 422, description: 'Order is already paid')]
    public function cancel(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        $order = $this->findOwnedOrder($request, $user->id);
        if ($order instanceof Response) {
            return $order;
        }

        if ($order->isPaid()) {
            return $this->response(['error' => 'A paid order cannot be cancelled.'], 422);
        }

        $order->update([
            'status' => Order::STATUS_CANCELLED,
            'payment_status' => 'CANCELLED',
        ]);

        $this->ordersRepository->update($order->id, [
            'status' => Order::STATUS_CANCELLED,
            'payment_status' => 'CANCELLED',
        ]);

        return $this->response(['data' => $this->toResponse($order)]);
    }

    #[ApiOperation(summary: 'Simulate the payment of an order (dev mode only)', tags: ['checkout'])]
    #[ApiResponse(status: 200, description: 'Order paid', dto: CheckoutResponseDTO::class)]
    #[ApiResponse(status: 401, description: 'Not authenticated')]
    #[ApiResponse(status: 403, description: 'Order belongs to another user or dev mode is off')]
    #[ApiResponse(status: 404, description: 'Order not found')]
    public function simulatePayment(Request $request): Response
    {
        $user = $this->resolveUser($request);
        if ($user === null) {
            return $this->response(['error' => 'Not authenticated'], 401);
        }

        if (getenv('ABACATE_PAY_DEV_MODE') !== 'true') {
            return $this->response(['error' => 'Payment simulation is only available in dev mode.'], 403);
        }

        $order = $this->findOwnedOrder($request, $user->id);
        if ($order instanceof Response) {
            return $order;
        }

        if ($order->payment_id === null) {
            return $this->response(['error' => 'Order has no payment to simulate.'], 422);
        }

        try {
            $payment = $this->abacatePay->simulatePixPayment($order->payment_id);
        } catch (AbacatePayException $e) {
            return $this->response(['error' => 'Payment could not be simulated: ' . $e->getMessage()], 502);
        }

        $this->applyPaymentStatus($order, strtoupper((string) ($payment['data']['status'] ?? '')));

        return $this->response(['data' => $this->toResponse($order)]);
    }

    #[ApiOperation(summary: 'AbacatePay webhook receiver', tags: ['checkout'])]
    #[ApiResponse(status: 200, description: 'Event processed')]
    #[ApiResponse(status: 400, description: 'Invalid payload')]
    #[ApiResponse(status: 401, description: 'Invalid signature')]
    public function webhook(Request $request): Response
    {
        if ($this->webhookVerifier->isConfigured()) {
            $signature = $_SERVER['HTTP_X_WEBHOOK_SIGNATURE'] ?? null;
            if (!$this->webhookVerifier->verify($request->body, is_string($signature) ? $signature : null)) {
                return $this->response(['error' => 'Invalid signature'], 401);
            }
        }

        if ($request->body === '') {
            return $this->response(['error' => 'Request body is empty'], 400);
        }

        try {
            $payload = json_decode($request->body, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            return $this->response(['error' => 'Invalid JSON format'], 400);
        }

        if (!is_array($payload) || array_is_list($payload)) {
            return $this->response(['error' => 'Invalid payload'], 400);
        }

        $event = is_string($payload['event'] ?? null) ? $payload['event'] : '';
        $data = is_array($payload['data'] ?? null) ? $payload['data'] : [];

        if (in_array($event, self::PAID_EVENTS, true)) {
            $orderId = $data['externalId']
                ?? ($data['billing']['externalId'] ?? null)
                ?? ($data['metadata']['order_id'] ?? null)
                ?? null;

            if (is_string($orderId) && $orderId !== '') {
                $order = $this->ordersRepository->findById($orderId);
                if ($order !== null && !$order->isPaid()) {
                    $order->markPaid();
                    $this->ordersRepository->update($order->id, [
                        'status' => Order::STATUS_PAID,
                        'payment_status' => 'PAID',
                        'paid_at' => $order->paid_at,
                    ]);
                    $this->clearCart($order->user_id);
                }
            }
        }

        return $this->response(['received' => true]);
    }

    /**
     * @return array<int, array{collectable_id: string, variant_id: ?string, quantity: int, unit_price: float, name: string, image: ?string}>|Response
     */
    private function resolveCartItems(string $userId): array|Response
    {
        $list = $this->listsRepository->findByUserAndType($userId, 'cart');
        $cartItems = $list !== null ? $this->itemsRepository->findByList($list->id) : [];

        $items = [];

        foreach ($cartItems as $item) {
            $collectable = $this->collectablesRepository->findById($item->collectable_id);
            if ($collectable === null) {
                continue;
            }

            $variant = $item->variant_id !== null ? $this->variantsRepository->findById($item->variant_id) : null;

            $unitPrice = $variant?->getEffectivePrice($collectable->price) ?? $collectable->price;

            $items[] = [
                'collectable_id' => $collectable->id,
                'variant_id' => $variant?->id,
                'quantity' => $item->quantity,
                'unit_price' => round((float) $unitPrice, 2),
                'name' => $collectable->name,
                'image' => $collectable->images[0] ?? null,
            ];
        }

        if ($items === []) {
            return $this->response([
                'errors' => [
                    ['field' => 'cart', 'code' => 'EMPTY_CART', 'message' => 'Your cart is empty.'],
                ],
            ], 422);
        }

        return $items;
    }

    private function findOwnedOrder(Request $request, string $userId): Order|Response
    {
        $id = $request->params['id'] ?? '';
        if ($id === '') {
            return $this->response(['error' => 'Order ID is required'], 400);
        }

        $order = $this->ordersRepository->findById($id);
        if ($order === null) {
            return $this->response(['error' => 'Order not found'], 404);
        }

        if ($order->user_id !== $userId) {
            return $this->response(['error' => 'Not authorized to access this order'], 403);
        }

        return $order;
    }

    private function refreshPaymentStatus(Order $order): void
    {
        if ($order->payment_id === null || $order->isPaid()) {
            return;
        }

        try {
            $result = $this->abacatePay->checkPixQrCode($order->payment_id);
        } catch (AbacatePayException) {
            return;
        }

        $this->applyPaymentStatus($order, strtoupper((string) ($result['data']['status'] ?? '')));
    }

    private function applyPaymentStatus(Order $order, string $providerStatus): void
    {
        if ($providerStatus === '') {
            return;
        }

        $mapped = match ($providerStatus) {
            'PAID', 'COMPLETED', 'APPROVED' => Order::STATUS_PAID,
            'EXPIRED' => Order::STATUS_EXPIRED,
            'CANCELLED', 'CANCELED' => Order::STATUS_CANCELLED,
            default => null,
        };

        if ($mapped === Order::STATUS_PAID && !$order->isPaid()) {
            $order->markPaid();
            $this->clearCart($order->user_id);
        } elseif ($mapped !== null && $mapped !== $order->status) {
            $order->update(['status' => $mapped]);
        }

        $order->update(['payment_status' => $providerStatus]);

        $this->ordersRepository->update($order->id, [
            'status' => $order->status,
            'payment_status' => $providerStatus,
            'paid_at' => $order->paid_at,
        ]);
    }

    private function clearCart(string $userId): void
    {
        $list = $this->listsRepository->findByUserAndType($userId, 'cart');
        if ($list === null) {
            return;
        }

        foreach ($this->itemsRepository->findByList($list->id) as $item) {
            $this->itemsRepository->delete($item->id);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function toResponse(Order $order): array
    {
        return [
            'id' => $order->id,
            'status' => $order->status,
            'subtotal' => $order->subtotal,
            'shipping_price' => $order->shipping_price,
            'total' => $order->total,
            'currency' => $order->currency,
            'items' => $order->items,
            'customer' => $order->customer,
            'shipping' => $order->shipping,
            'payment' => [
                'provider' => $order->payment_provider,
                'id' => $order->payment_id,
                'status' => $order->payment_status,
            ],
            'pix' => $order->payment_id !== null ? [
                'id' => $order->payment_id,
                'br_code' => $order->pix_br_code,
                'br_code_base64' => $order->pix_br_code_base64,
                'expires_at' => $order->pix_expires_at,
                'amount' => (int) round($order->total * 100),
                'status' => $order->payment_status,
            ] : null,
            'paid_at' => $order->paid_at,
        ];
    }

    private function resolveUser(Request $request): ?\Izumi\Backend\app\Models\Auth\User
    {
        $cookieValue = $_COOKIE[SessionResolver::COOKIE_NAME] ?? null;
        return $this->resolver->resolve(is_string($cookieValue) ? $cookieValue : null);
    }

    private static function onlyDigits(string $value): string
    {
        return (string) preg_replace('/\D/', '', $value);
    }

    private static function toTimestamp(mixed $value): ?string
    {
        if (!is_string($value) || $value === '') {
            return null;
        }

        $timestamp = strtotime($value);
        return $timestamp === false ? null : date('Y-m-d H:i:s', $timestamp);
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

    /**
     * @param list<ValidationError> $errors
     * @return list<array{field: string, code: string, message: string}>
     */
    private static function mapPrefixedValidationErrors(array $errors, string $prefix): array
    {
        return array_map(
            static fn(ValidationError $error): array => [
                'field' => $prefix . '.' . $error->field,
                'code' => $error->code,
                'message' => $error->message,
            ],
            $errors,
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
            $errors,
        );
    }
}
