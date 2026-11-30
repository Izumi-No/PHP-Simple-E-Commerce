<?php

use Izumi\Backend\app\Controllers\CollectableLists\CollectableListsController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    CollectableListsController $listsController
): void {
    $router->get(
        '/cart',
        [$listsController, 'getCart']
    );

    $router->get(
        '/wishlist',
        [$listsController, 'getWishlist']
    );

    $router->post(
        '/cart/items',
        [$listsController, 'addToCart']
    );

    $router->post(
        '/wishlist/items',
        [$listsController, 'addToWishlist']
    );

    $router->put(
        '/cart/items/{itemId}',
        [$listsController, 'updateCartItem']
    );

    $router->put(
        '/wishlist/items/{itemId}',
        [$listsController, 'updateWishlistItem']
    );

    $router->delete(
        '/cart/items/{itemId}',
        [$listsController, 'removeFromCart']
    );

    $router->delete(
        '/wishlist/items/{itemId}',
        [$listsController, 'removeFromWishlist']
    );

    $router->delete(
        '/cart',
        [$listsController, 'clearCart']
    );
};