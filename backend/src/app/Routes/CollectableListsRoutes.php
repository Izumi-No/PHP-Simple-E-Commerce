<?php

use Izumi\Backend\app\Controllers\CollectableLists\CollectableListsController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    CollectableListsController $listsController
): void {
    $router->get(
        '/cart',
        [$listsController, 'getCart'],
        protected: true
    );

    $router->get(
        '/wishlist',
        [$listsController, 'getWishlist'],
        protected: true
    );

    $router->post(
        '/cart/items',
        [$listsController, 'addToCart'],
        protected: true
    );

    $router->post(
        '/wishlist/items',
        [$listsController, 'addToWishlist'],
        protected: true
    );

    $router->put(
        '/cart/items/{itemId}',
        [$listsController, 'updateCartItem'],
        protected: true
    );

    $router->put(
        '/wishlist/items/{itemId}',
        [$listsController, 'updateWishlistItem'],
        protected: true
    );

    $router->delete(
        '/cart/items/{itemId}',
        [$listsController, 'removeFromCart'],
        protected: true
    );

    $router->delete(
        '/wishlist/items/{itemId}',
        [$listsController, 'removeFromWishlist'],
        protected: true
    );

    $router->delete(
        '/cart',
        [$listsController, 'clearCart'],
        protected: true
    );
};