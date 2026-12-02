<?php

use Izumi\Backend\app\Controllers\Users\UsersController;
use Izumi\Backend\app\Shared\Router;

return function (Router $router, UsersController $usersController): void {
    $router->get('/users', [$usersController, 'getAll'], protected: true);
};
