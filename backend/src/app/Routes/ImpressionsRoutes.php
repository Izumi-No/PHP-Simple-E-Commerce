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
        [$impressionsController, 'getMine']
    );

    $router->post(
        '/collectables/{collectableId}/impressions',
        [$impressionsController, 'create']
    );

    $router->put(
        '/impressions/{id}',
        [$impressionsController, 'update']
    );

    $router->delete(
        '/impressions/{id}',
        [$impressionsController, 'delete']
    );
};