<?php

use Izumi\Backend\app\Controllers\Collections\CollectionsController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    CollectionsController $collectionsController
): void {
    $router->get(
        '/collections',
        [$collectionsController, 'getAll']
    );

    $router->get(
        '/collections/{id}',
        [$collectionsController, 'getById']
    );

    $router->post(
        '/collections',
        [$collectionsController, 'create']
    );

    $router->put(
        '/collections/{id}',
        [$collectionsController, 'update']
    );

    $router->delete(
        '/collections/{id}',
        [$collectionsController, 'delete']
    );
};