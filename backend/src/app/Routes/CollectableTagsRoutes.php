<?php

use Izumi\Backend\app\Controllers\Collectables\CollectableTagsController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    CollectableTagsController $collectableTagsController
): void {
    $router->get(
        '/collectables/{collectableId}/tags',
        [$collectableTagsController, 'getTags']
    );

    $router->post(
        '/collectables/{collectableId}/tags',
        [$collectableTagsController, 'attachTag'],
        protected: true
    );

    $router->delete(
        '/collectables/{collectableId}/tags/{tagId}',
        [$collectableTagsController, 'detachTag'],
        protected: true
    );
};