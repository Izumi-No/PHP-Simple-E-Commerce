<?php

use Izumi\Backend\app\Controllers\CollectableVariants\CollectableVariantsController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    CollectableVariantsController $variantsController
): void {
    $router->get(
        '/collectables/{collectableId}/variants',
        [$variantsController, 'getByCollectable']
    );

    $router->get(
        '/collectable-variants/{id}',
        [$variantsController, 'getById']
    );

    $router->post(
        '/collectables/{collectableId}/variants',
        [$variantsController, 'create'],
        protected: true
    );

    $router->put(
        '/collectable-variants/{id}',
        [$variantsController, 'update'],
        protected: true
    );

    $router->delete(
        '/collectable-variants/{id}',
        [$variantsController, 'delete'],
        protected: true
    );
};