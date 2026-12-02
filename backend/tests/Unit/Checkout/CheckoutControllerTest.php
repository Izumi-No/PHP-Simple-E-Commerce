<?php

declare(strict_types=1);

namespace Tests\Unit\Checkout;

use Izumi\Backend\app\Controllers\Checkout\CheckoutController;
use Izumi\Backend\app\Models\Auth\Session;
use Izumi\Backend\app\Models\Auth\User;
use Izumi\Backend\app\Models\Collectable\Collectable;
use Izumi\Backend\app\Models\CollectableList\CollectableList;
use Izumi\Backend\app\Models\CollectableListItem\CollectableListItem;
use Izumi\Backend\app\Models\Order\Order;
use Izumi\Backend\app\Repositories\CollectableListItems\InMemoryCollectableListItemsRepository;
use Izumi\Backend\app\Repositories\CollectableLists\InMemoryCollectableListsRepository;
use Izumi\Backend\app\Repositories\Collectables\InMemoryCollectablesRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\InMemoryCollectableVariantsRepository;
use Izumi\Backend\app\Repositories\Orders\InMemoryOrdersRepository;
use Izumi\Backend\app\Repositories\Sessions\InMemorySessionsRepository;
use Izumi\Backend\app\Repositories\Users\InMemoryUsersRepository;
use Izumi\Backend\app\Services\AbacatePay\AbacatePayWebhookVerifier;
use Izumi\Backend\app\Services\Shipping\ShippingCalculator;
use Izumi\Backend\app\Shared\Auth\SessionResolver;
use Izumi\Backend\app\Shared\Request;
use PHPUnit\Framework\TestCase;

final class CheckoutControllerTest extends TestCase
{
    private InMemoryUsersRepository $users;
    private InMemorySessionsRepository $sessions;
    private InMemoryCollectableListsRepository $lists;
    private InMemoryCollectableListItemsRepository $listItems;
    private InMemoryCollectablesRepository $collectables;
    private InMemoryCollectableVariantsRepository $variants;
    private InMemoryOrdersRepository $orders;
    private FakeAbacatePayClient $abacatePay;
    private CheckoutController $controller;

    private string $userId = '';
    private string $collectableId = '';

    protected function setUp(): void
    {
        $this->users = new InMemoryUsersRepository();
        $this->sessions = new InMemorySessionsRepository();
        $this->lists = new InMemoryCollectableListsRepository();
        $this->listItems = new InMemoryCollectableListItemsRepository();
        $this->collectables = new InMemoryCollectablesRepository();
        $this->variants = new InMemoryCollectableVariantsRepository();
        $this->orders = new InMemoryOrdersRepository();
        $this->abacatePay = new FakeAbacatePayClient();

        $user = User::create(['name' => 'Maria', 'nickname' => 'maria']);
        $this->assertIsObject($user);
        $this->users->save($user);
        $this->userId = $user->id;

        $collectable = Collectable::create([
            'shop_id' => 'shop-1',
            'name' => 'Boneca Aurora',
            'description' => 'Boneca artesanal',
            'images' => ['https://example.com/aurora.png'],
            'price' => 80.0,
        ]);
        $this->assertIsObject($collectable);
        $this->collectables->save($collectable);
        $this->collectableId = $collectable->id;

        $this->controller = new CheckoutController(
            $this->orders,
            $this->lists,
            $this->listItems,
            $this->collectables,
            $this->variants,
            new ShippingCalculator(freeShippingThreshold: 199.0),
            $this->abacatePay,
            new AbacatePayWebhookVerifier(''),
            new SessionResolver($this->sessions, $this->users),
        );

        $_COOKIE = [];
        unset($_SERVER['HTTP_X_WEBHOOK_SIGNATURE']);
        putenv('ABACATE_PAY_DEV_MODE');
    }

    protected function tearDown(): void
    {
        $_COOKIE = [];
        unset($_SERVER['HTTP_X_WEBHOOK_SIGNATURE']);
        putenv('ABACATE_PAY_DEV_MODE');
    }

    // ── Create ───────────────────────────────────────────────

    public function testCreateCheckoutRequiresAuthentication(): void
    {
        $response = $this->controller->create($this->checkoutRequest());

        $this->assertSame(401, $response->status);
    }

    public function testCreateCheckoutRejectsEmptyCart(): void
    {
        $this->authenticate();

        $response = $this->controller->create($this->checkoutRequest());

        $this->assertSame(422, $response->status);
        $this->assertSame('EMPTY_CART', $response->body['errors'][0]['code']);
    }

    public function testCreateCheckoutCreatesOrderAndPix(): void
    {
        $this->authenticate();
        $this->addToCart(quantity: 2);

        $response = $this->controller->create($this->checkoutRequest());

        $this->assertSame(201, $response->status);
        $this->assertSame('Checkout created successfully', $response->body['message']);

        $order = $response->body['data'];
        $this->assertSame(Order::STATUS_PENDING, $order['status']);
        $this->assertSame(160.0, $order['subtotal']);
        $this->assertGreaterThan(0.0, $order['shipping_price']);
        $this->assertSame(
            round($order['subtotal'] + $order['shipping_price'], 2),
            $order['total'],
        );

        $this->assertNotNull($order['pix']);
        $this->assertSame('pix_char_fake1', $order['pix']['id']);
        $this->assertSame('00020126fake-br-code', $order['pix']['br_code']);
        $this->assertSame('PENDING', $order['pix']['status']);

        $created = $this->abacatePay->created[0];
        $this->assertSame((int) round($order['total'] * 100), $created['amount']);
        $this->assertSame($order['id'], $created['externalId']);
        $this->assertSame('52998224725', $created['customer']['taxId']);
        $this->assertSame($order['id'], $created['metadata']['order_id']);
    }

    public function testCreateCheckoutAppliesFreeShippingAboveThreshold(): void
    {
        $this->authenticate();
        $this->addToCart(quantity: 3); // 3 x 80 = 240

        $response = $this->controller->create($this->checkoutRequest());

        $this->assertSame(201, $response->status);
        $this->assertSame(240.0, $response->body['data']['subtotal']);
        $this->assertSame(0.0, $response->body['data']['shipping_price']);
        $this->assertSame(240.0, $response->body['data']['total']);
    }

    public function testCreateCheckoutRequiresAddressForDelivery(): void
    {
        $this->authenticate();
        $this->addToCart();

        $request = new Request(
            method: 'POST',
            uri: '/checkout',
            body: json_encode([
                'customer' => $this->customerPayload(),
                'shipping_method' => 'pac',
            ], JSON_THROW_ON_ERROR),
        );

        $response = $this->controller->create($request);

        $this->assertSame(422, $response->status);
        $this->assertSame('address', $response->body['errors'][0]['field']);
    }

    public function testCreateCheckoutRejectsInvalidCep(): void
    {
        $this->authenticate();
        $this->addToCart();

        $request = new Request(
            method: 'POST',
            uri: '/checkout',
            body: json_encode([
                'customer' => $this->customerPayload(),
                'address' => array_merge($this->addressPayload(), ['zip_code' => '123']),
                'shipping_method' => 'pac',
            ], JSON_THROW_ON_ERROR),
        );

        $response = $this->controller->create($request);

        $this->assertSame(422, $response->status);
        $this->assertSame('address.zip_code', $response->body['errors'][0]['field']);
    }

    public function testCreateCheckoutRejectsInvalidCustomerEmail(): void
    {
        $this->authenticate();
        $this->addToCart();

        $request = new Request(
            method: 'POST',
            uri: '/checkout',
            body: json_encode([
                'customer' => array_merge($this->customerPayload(), ['email' => 'not-an-email']),
                'address' => $this->addressPayload(),
                'shipping_method' => 'pac',
            ], JSON_THROW_ON_ERROR),
        );

        $response = $this->controller->create($request);

        $this->assertSame(422, $response->status);
        $this->assertSame('customer.email', $response->body['errors'][0]['field']);
    }

    public function testCreateCheckoutReturns503WhenPaymentsAreNotConfigured(): void
    {
        $this->authenticate();
        $this->addToCart();
        $this->abacatePay->configured = false;

        $response = $this->controller->create($this->checkoutRequest());

        $this->assertSame(503, $response->status);
    }

    public function testCreateCheckoutReturns502WhenProviderFails(): void
    {
        $this->authenticate();
        $this->addToCart();
        $this->abacatePay->failure = 'Provider is down';

        $response = $this->controller->create($this->checkoutRequest());

        $this->assertSame(502, $response->status);
        $this->assertStringContainsString('Provider is down', $response->body['error']);
    }

    // ── Status ───────────────────────────────────────────────

    public function testGetOrderMarksItPaidAndClearsTheCart(): void
    {
        $this->authenticate();
        $this->addToCart();

        $created = $this->controller->create($this->checkoutRequest());
        $orderId = $created->body['data']['id'];
        $paymentId = $created->body['data']['pix']['id'];

        $this->abacatePay->statuses[$paymentId] = 'PAID';

        $response = $this->controller->get(new Request(
            method: 'GET',
            uri: "/checkout/{$orderId}",
            params: ['id' => $orderId],
        ));

        $this->assertSame(200, $response->status);
        $this->assertSame(Order::STATUS_PAID, $response->body['data']['status']);
        $this->assertNotNull($response->body['data']['paid_at']);

        $list = $this->lists->findByUserAndType($this->userId, 'cart');
        $this->assertNotNull($list);
        $this->assertCount(0, $this->listItems->findByList($list->id));
    }

    public function testGetOrderOfAnotherUserIsForbidden(): void
    {
        $this->authenticate();
        $this->addToCart();
        $created = $this->controller->create($this->checkoutRequest());
        $orderId = $created->body['data']['id'];

        $other = User::create(['name' => 'Outra', 'nickname' => 'outra']);
        $this->assertIsObject($other);
        $this->users->save($other);
        $this->authenticate($other->id);

        $response = $this->controller->get(new Request(
            method: 'GET',
            uri: "/checkout/{$orderId}",
            params: ['id' => $orderId],
        ));

        $this->assertSame(403, $response->status);
    }

    public function testGetOrderReturns404WhenMissing(): void
    {
        $this->authenticate();

        $response = $this->controller->get(new Request(
            method: 'GET',
            uri: '/checkout/unknown',
            params: ['id' => 'unknown'],
        ));

        $this->assertSame(404, $response->status);
    }

    public function testListReturnsTheUserOrders(): void
    {
        $this->authenticate();
        $this->addToCart();
        $this->controller->create($this->checkoutRequest());

        $response = $this->controller->list(new Request(method: 'GET', uri: '/checkout'));

        $this->assertSame(200, $response->status);
        $this->assertCount(1, $response->body['data']);
    }

    // ── Cancel ──────────────────────────────────────────────

    public function testCancelMarksTheOrderCancelled(): void
    {
        $this->authenticate();
        $this->addToCart();
        $created = $this->controller->create($this->checkoutRequest());
        $orderId = $created->body['data']['id'];

        $response = $this->controller->cancel(new Request(
            method: 'POST',
            uri: "/checkout/{$orderId}/cancel",
            params: ['id' => $orderId],
        ));

        $this->assertSame(200, $response->status);
        $this->assertSame(Order::STATUS_CANCELLED, $response->body['data']['status']);

        $order = $this->orders->findById($orderId);
        $this->assertNotNull($order);
        $this->assertSame(Order::STATUS_CANCELLED, $order->status);
    }

    public function testCancelRefusesAPaidOrder(): void
    {
        $this->authenticate();
        $this->addToCart();
        $created = $this->controller->create($this->checkoutRequest());
        $orderId = $created->body['data']['id'];

        $paymentId = $created->body['data']['pix']['id'];
        $this->abacatePay->statuses[$paymentId] = 'PAID';

        $this->controller->get(new Request(
            method: 'GET',
            uri: "/checkout/{$orderId}",
            params: ['id' => $orderId],
        ));

        $response = $this->controller->cancel(new Request(
            method: 'POST',
            uri: "/checkout/{$orderId}/cancel",
            params: ['id' => $orderId],
        ));

        $this->assertSame(422, $response->status);
    }

    // ── Simulation (dev mode) ────────────────────────────────
    public function testSimulatePaymentIsBlockedOutsideDevMode(): void
    {
        $this->authenticate();
        $this->addToCart();
        $created = $this->controller->create($this->checkoutRequest());
        $orderId = $created->body['data']['id'];

        $response = $this->controller->simulatePayment(new Request(
            method: 'POST',
            uri: "/checkout/{$orderId}/simulate-payment",
            params: ['id' => $orderId],
        ));

        $this->assertSame(403, $response->status);
    }

    public function testSimulatePaymentMarksTheOrderPaid(): void
    {
        putenv('ABACATE_PAY_DEV_MODE=true');
        $this->authenticate();
        $this->addToCart();
        $created = $this->controller->create($this->checkoutRequest());
        $orderId = $created->body['data']['id'];

        $response = $this->controller->simulatePayment(new Request(
            method: 'POST',
            uri: "/checkout/{$orderId}/simulate-payment",
            params: ['id' => $orderId],
        ));

        $this->assertSame(200, $response->status);
        $this->assertSame(Order::STATUS_PAID, $response->body['data']['status']);
    }

    // ── Webhook ──────────────────────────────────────────────

    public function testWebhookMarksTheOrderAsPaid(): void
    {
        $this->authenticate();
        $this->addToCart();
        $created = $this->controller->create($this->checkoutRequest());
        $orderId = $created->body['data']['id'];

        $response = $this->controller->webhook(new Request(
            method: 'POST',
            uri: '/webhooks/abacatepay',
            body: json_encode([
                'event' => 'billing.paid',
                'data' => ['externalId' => $orderId],
            ], JSON_THROW_ON_ERROR),
        ));

        $this->assertSame(200, $response->status);

        $order = $this->orders->findById($orderId);
        $this->assertNotNull($order);
        $this->assertTrue($order->isPaid());
    }

    public function testWebhookAcceptsTheTransparentCompletedEvent(): void
    {
        $this->authenticate();
        $this->addToCart();
        $created = $this->controller->create($this->checkoutRequest());
        $orderId = $created->body['data']['id'];

        $response = $this->controller->webhook(new Request(
            method: 'POST',
            uri: '/webhooks/abacatepay',
            body: json_encode([
                'event' => 'transparent.completed',
                'data' => ['metadata' => ['order_id' => $orderId]],
            ], JSON_THROW_ON_ERROR),
        ));

        $this->assertSame(200, $response->status);

        $order = $this->orders->findById($orderId);
        $this->assertNotNull($order);
        $this->assertTrue($order->isPaid());
    }

    public function testWebhookRejectsInvalidSignature(): void
    {
        $controller = new CheckoutController(
            $this->orders,
            $this->lists,
            $this->listItems,
            $this->collectables,
            $this->variants,
            new ShippingCalculator(freeShippingThreshold: 199.0),
            $this->abacatePay,
            new AbacatePayWebhookVerifier('secret'),
            new SessionResolver($this->sessions, $this->users),
        );

        $_SERVER['HTTP_X_WEBHOOK_SIGNATURE'] = 'invalid-signature';

        $response = $controller->webhook(new Request(
            method: 'POST',
            uri: '/webhooks/abacatepay',
            body: '{"event":"billing.paid"}',
        ));

        $this->assertSame(401, $response->status);
    }

    public function testWebhookAcceptsValidSignature(): void
    {
        $secret = 'secret';
        $body = json_encode([
            'event' => 'billing.paid',
            'data' => ['externalId' => 'whatever'],
        ], JSON_THROW_ON_ERROR);

        $controller = new CheckoutController(
            $this->orders,
            $this->lists,
            $this->listItems,
            $this->collectables,
            $this->variants,
            new ShippingCalculator(freeShippingThreshold: 199.0),
            $this->abacatePay,
            new AbacatePayWebhookVerifier($secret),
            new SessionResolver($this->sessions, $this->users),
        );

        $_SERVER['HTTP_X_WEBHOOK_SIGNATURE'] = base64_encode(hash_hmac('sha256', $body, $secret, true));

        $response = $controller->webhook(new Request(
            method: 'POST',
            uri: '/webhooks/abacatepay',
            body: $body,
        ));

        $this->assertSame(200, $response->status);
    }

    // ── Helpers ──────────────────────────────────────────────

    private function authenticate(?string $userId = null): void
    {
        $userId ??= $this->userId;

        $session = Session::create([
            'user' => $userId,
            'expiration' => (new \DateTimeImmutable('+1 hour'))->format('Y-m-d H:i:s'),
            'created_at' => date('Y-m-d H:i:s'),
        ]);
        $this->assertIsObject($session);
        $this->sessions->save($session);

        $_COOKIE[SessionResolver::COOKIE_NAME] = $session->id;
    }

    private function addToCart(int $quantity = 1): void
    {
        $list = CollectableList::create(['user_id' => $this->userId, 'type' => 'cart']);
        $this->assertIsObject($list);
        $this->lists->save($list);

        $item = CollectableListItem::create([
            'list_id' => $list->id,
            'collectable_id' => $this->collectableId,
            'variant_id' => null,
            'quantity' => $quantity,
        ]);
        $this->assertIsObject($item);
        $this->listItems->save($item);
    }

    private function checkoutRequest(): Request
    {
        return new Request(
            method: 'POST',
            uri: '/checkout',
            body: json_encode([
                'customer' => $this->customerPayload(),
                'address' => $this->addressPayload(),
                'shipping_method' => 'pac',
            ], JSON_THROW_ON_ERROR),
        );
    }

    /** @return array<string, string> */
    private function customerPayload(): array
    {
        return [
            'name' => 'Maria Silva',
            'email' => 'maria@email.com',
            'tax_id' => '529.982.247-25',
            'cellphone' => '(11) 99999-9999',
        ];
    }

    /** @return array<string, string> */
    private function addressPayload(): array
    {
        return [
            'zip_code' => '01310-100',
            'street' => 'Av. Paulista',
            'number' => '1000',
            'neighborhood' => 'Bela Vista',
            'city' => 'São Paulo',
            'state' => 'SP',
        ];
    }
}
