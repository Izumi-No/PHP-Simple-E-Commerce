<?php

require_once __DIR__ . '/../vendor/autoload.php';

use Izumi\Backend\app\Controllers\Auth\AuthController;
use Izumi\Backend\app\Controllers\Checkout\CheckoutController;
use Izumi\Backend\app\Controllers\CollectableLists\CollectableListsController;
use Izumi\Backend\app\Controllers\Collectables\CollectablesController;
use Izumi\Backend\app\Controllers\Collectables\CollectableTagsController;
use Izumi\Backend\app\Controllers\CollectableVariants\CollectableVariantsController;
use Izumi\Backend\app\Controllers\Collections\CollectionsController;
use Izumi\Backend\app\Controllers\Impressions\ImpressionsController;
use Izumi\Backend\app\Controllers\ProductsController;
use Izumi\Backend\app\Controllers\Shipping\ShippingController;
use Izumi\Backend\app\Controllers\Shops\ShopsController;
use Izumi\Backend\app\Controllers\Users\UsersController;
use Izumi\Backend\app\Repositories\CollectableListItems\PostgresCollectableListItemsRepository;
use Izumi\Backend\app\Repositories\CollectableLists\PostgresCollectableListsRepository;
use Izumi\Backend\app\Repositories\Collectables\PostgresCollectablesRepository;
use Izumi\Backend\app\Repositories\CollectableTags\PostgresCollectableTagsRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\PostgresCollectableVariantsRepository;
use Izumi\Backend\app\Repositories\Collections\PostgresCollectionsRepository;
use Izumi\Backend\app\Repositories\Impressions\PostgresImpressionsRepository;
use Izumi\Backend\app\Repositories\Orders\PostgresOrdersRepository;
use Izumi\Backend\app\Repositories\Products\PostgresProductsRepository;
use Izumi\Backend\app\Repositories\Sessions\PostgresSessionsRepository;
use Izumi\Backend\app\Repositories\Shops\PostgresShopsRepository;
use Izumi\Backend\app\Repositories\Tags\PostgresTagsRepository;
use Izumi\Backend\app\Repositories\TempUsers\PostgresTempUsersRepository;
use Izumi\Backend\app\Repositories\UserIdentities\PostgresUserIdentitiesRepository;
use Izumi\Backend\app\Models\Auth\User;
use Izumi\Backend\app\Repositories\Users\PostgresUsersRepository;
use Izumi\Backend\app\Services\AbacatePay\AbacatePayClient;
use Izumi\Backend\app\Services\AbacatePay\AbacatePayWebhookVerifier;
use Izumi\Backend\app\Services\Shipping\CepLookup;
use Izumi\Backend\app\Services\Shipping\ShippingCalculator;
use Izumi\Backend\app\Shared\Auth\SessionResolver;
use Izumi\Backend\app\Shared\OpenAPI\OpenApiGenerator;
use Izumi\Backend\app\Shared\OpenAPI\SwaggerUI;
use Izumi\Backend\app\Shared\Request;
use Izumi\Backend\app\Shared\Response;
use Izumi\Backend\app\Shared\Router;

$router = new Router();

$pdo = require __DIR__ . '/../src/app/Database/postgres.php';

// Product dependencies
$productRepository = new PostgresProductsRepository($pdo);
$productController = new ProductsController($productRepository);

// Shops and Tags dependencies
$shopsRepository = new PostgresShopsRepository($pdo);
$tagsRepository = new PostgresTagsRepository($pdo);

// Auth dependencies
$usersRepository = new PostgresUsersRepository($pdo);
$identitiesRepository = new PostgresUserIdentitiesRepository($pdo);
$sessionsRepository = new PostgresSessionsRepository($pdo);
$tempUsersRepository = new PostgresTempUsersRepository($pdo);
$sessionResolver = new SessionResolver($sessionsRepository, $usersRepository);

// Guard for protected routes: resolves the authenticated user from the
// session cookie. Protected routes return 401 when this yields null.
$router->setAuthGuard(static function () use ($sessionResolver): ?User {
    $cookie = $_COOKIE[SessionResolver::COOKIE_NAME] ?? null;
    return $sessionResolver->resolve(is_string($cookie) ? $cookie : null);
});

$authController = new AuthController(
    $usersRepository,
    $identitiesRepository,
    $sessionsRepository,
    $tempUsersRepository,
    $shopsRepository,
    $sessionResolver,
);

$shopsController = new ShopsController($shopsRepository, $tagsRepository, $sessionResolver);
$usersController = new UsersController($usersRepository, $identitiesRepository, $shopsRepository, $sessionResolver);

// Collections dependencies
$collectionsRepository = new PostgresCollectionsRepository($pdo);
$collectionsController = new CollectionsController($collectionsRepository);

// Collectables dependencies
$collectablesRepository = new PostgresCollectablesRepository($pdo);
$collectableVariantsRepository = new PostgresCollectableVariantsRepository($pdo);
$collectableTagsRepository = new PostgresCollectableTagsRepository($pdo);
$collectablesController = new CollectablesController(
    $collectablesRepository,
    $collectableVariantsRepository,
    $collectableTagsRepository,
);

// Collectable Variants dependencies
$collectableVariantsController = new CollectableVariantsController(
    $collectableVariantsRepository,
    $collectablesRepository,
);

// Impressions dependencies
$impressionsRepository = new PostgresImpressionsRepository($pdo);
$impressionsController = new ImpressionsController(
    $impressionsRepository,
    $collectablesRepository,
    $usersRepository,
    $sessionResolver,
);

// Collectable Lists dependencies
$collectableListsRepository = new PostgresCollectableListsRepository($pdo);
$collectableListItemsRepository = new PostgresCollectableListItemsRepository($pdo);
$collectableListsController = new CollectableListsController(
    $collectableListsRepository,
    $collectableListItemsRepository,
    $collectablesRepository,
    $collectableVariantsRepository,
    $sessionResolver,
);

// Collectable Tags dependencies
$collectableTagsRepository = new PostgresCollectableTagsRepository($pdo);
$collectableTagsController = new CollectableTagsController(
    $collectablesRepository,
    $tagsRepository,
    $collectableTagsRepository,
);

// Shipping (simulated freight) dependencies
$shippingCalculator = ShippingCalculator::fromEnv();
$shippingController = new ShippingController(
    $collectablesRepository,
    $collectableVariantsRepository,
    $shippingCalculator,
    CepLookup::fromEnv(),
);

// Checkout (AbacatePay PIX) dependencies
$ordersRepository = new PostgresOrdersRepository($pdo);
$checkoutController = new CheckoutController(
    $ordersRepository,
    $collectableListsRepository,
    $collectableListItemsRepository,
    $collectablesRepository,
    $collectableVariantsRepository,
    $shippingCalculator,
    AbacatePayClient::fromEnv(),
    AbacatePayWebhookVerifier::fromEnv(),
    $sessionResolver,
);

$product_routes = require __DIR__ . '/../src/app/Routes/ProductsRoutes.php';
$auth_routes = require __DIR__ . '/../src/app/Routes/AuthRoutes.php';
$shops_routes = require __DIR__ . '/../src/app/Routes/ShopsRoutes.php';
$collections_routes = require __DIR__ . '/../src/app/Routes/CollectionsRoutes.php';
$collectables_routes = require __DIR__ . '/../src/app/Routes/CollectablesRoutes.php';
$variants_routes = require __DIR__ . '/../src/app/Routes/CollectableVariantsRoutes.php';
$impressions_routes = require __DIR__ . '/../src/app/Routes/ImpressionsRoutes.php';
$lists_routes = require __DIR__ . '/../src/app/Routes/CollectableListsRoutes.php';
$collectableTags_routes = require __DIR__ . '/../src/app/Routes/CollectableTagsRoutes.php';
$users_routes = require __DIR__ . '/../src/app/Routes/UsersRoutes.php';
$shipping_routes = require __DIR__ . '/../src/app/Routes/ShippingRoutes.php';
$checkout_routes = require __DIR__ . '/../src/app/Routes/CheckoutRoutes.php';

$origin = $_SERVER['HTTP_ORIGIN'] ?? null;
$rawAllowedOrigins = getenv('CORS_ALLOWED_ORIGINS') ?: 'http://localhost:3000,http://localhost:5173,http://localhost:1234,http://127.0.0.1:3000,http://127.0.0.1:5173,http://127.0.0.1:1234';
$allowedOrigins = array_values(array_filter(array_map('trim', explode(',', $rawAllowedOrigins))));
$isAllowedOrigin = $origin !== null && (
    in_array('*', $allowedOrigins, true) ||
    in_array($origin, $allowedOrigins, true) ||
    preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i', $origin) === 1
);

if ($isAllowedOrigin) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit();
}


$product_routes($router, $productController);
$auth_routes($router, $authController);
$shops_routes($router, $shopsController);
$collections_routes($router, $collectionsController);
$collectables_routes($router, $collectablesController);
$variants_routes($router, $collectableVariantsController);
$impressions_routes($router, $impressionsController);
$lists_routes($router, $collectableListsController);
$collectableTags_routes($router, $collectableTagsController);
$users_routes($router, $usersController);
$shipping_routes($router, $shippingController);
$checkout_routes($router, $checkoutController);

$openApiGenerator = new OpenApiGenerator();

$router->get('/openapi.json', function () use ($router, $openApiGenerator): Response {
    return new Response($openApiGenerator->generate($router->routes()));
});

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path === '/docs') {
    header('Content-Type: text/html; charset=utf-8');
    echo SwaggerUI::html('/openapi.json');
    exit();
}

$response = $router->dispatch($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);

$response->send();
