<?php

use Izumi\Backend\app\Controllers\Checkout\CheckoutController;
use Izumi\Backend\app\Shared\Router;

return function (
    Router $router,
    CheckoutController $checkoutController
): void {
    $router->post(
        '/checkout',
        [$checkoutController, 'create'],
        protected: true
    );

    $router->get(
        '/checkout',
        [$checkoutController, 'list'],
        protected: true
    );

    $router->get(
        '/checkout/{id}',
        [$checkoutController, 'get'],
        protected: true
    );

    $router->post(
        '/checkout/{id}/simulate-payment',
        [$checkoutController, 'simulatePayment'],
        protected: true
    );

    $router->post(
        '/checkout/{id}/cancel',
        [$checkoutController, 'cancel'],
        protected: true
    );

    // Public on purpose: authenticated by the AbacatePay webhook signature
    // verified inside the controller, not by a session cookie.
    $router->post(
        '/webhooks/abacatepay',
        [$checkoutController, 'webhook']
    );
};
