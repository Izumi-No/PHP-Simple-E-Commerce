<?php

use Izumi\Backend\app\Controllers\Shipping\ShippingController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    ShippingController $shippingController
): void {
    $router->post(
        '/shipping/quote',
        [$shippingController, 'quote']
    );
};
