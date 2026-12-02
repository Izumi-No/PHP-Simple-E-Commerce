<?php

use Izumi\Backend\app\Controllers\Collectables\CollectablesController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    CollectablesController $collectablesController
): void {
    $router->get(
        '/collectables',
        [$collectablesController, 'getAll']
    );

    $router->get(
        '/collectables/{id}',
        [$collectablesController, 'getById']
    );

    $router->post(
        '/collectables',
        [$collectablesController, 'create'],
        protected: true
    );

    $router->put(
        '/collectables/{id}',
        [$collectablesController, 'update'],
        protected: true
    );

    $router->delete(
        '/collectables/{id}',
        [$collectablesController, 'delete'],
        protected: true
    );
};