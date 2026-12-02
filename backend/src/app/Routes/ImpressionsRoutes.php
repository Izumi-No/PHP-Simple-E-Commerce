<?php

use Izumi\Backend\app\Controllers\Impressions\ImpressionsController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    ImpressionsController $impressionsController
): void {
    $router->get(
        '/impressions/recent',
        [$impressionsController, 'getRecent']
    );

    $router->get(
        '/collectables/{collectableId}/impressions',
        [$impressionsController, 'getByCollectable']
    );

    $router->get(
        '/collectables/{collectableId}/impressions/mine',
        [$impressionsController, 'getMine'],
        protected: true
    );

    $router->post(
        '/collectables/{collectableId}/impressions',
        [$impressionsController, 'create'],
        protected: true
    );

    $router->put(
        '/impressions/{id}',
        [$impressionsController, 'update'],
        protected: true
    );

    $router->delete(
        '/impressions/{id}',
        [$impressionsController, 'delete'],
        protected: true
    );
};