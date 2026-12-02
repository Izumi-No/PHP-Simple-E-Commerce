<?php

use Izumi\Backend\app\Controllers\Shops\ShopsController;
use Izumi\Backend\app\Shared\Router;

return function (Router $router, ShopsController $shopsController): void {
    $router->get('/shops', [$shopsController, 'getAll']);

    $router->post('/shops', [$shopsController, 'create'], protected: true);

    $router->get('/shops/me', [$shopsController, 'getMyShop'], protected: true);

    $router->get('/shops/{shopId}', [$shopsController, 'getById']);

    $router->put('/shops/{shopId}', [$shopsController, 'update'], protected: true);

    $router->delete('/shops/{shopId}', [$shopsController, 'delete'], protected: true);

    $router->get('/shops/{shopId}/tags', [$shopsController, 'getTags']);

    $router->post('/shops/{shopId}/tags', [$shopsController, 'createTag'], protected: true);

    $router->delete('/shops/{shopId}/tags/{tagId}', [$shopsController, 'deleteTag'], protected: true);
};
