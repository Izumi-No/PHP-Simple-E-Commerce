<?php

namespace Izumi\Backend\app\Models\Order\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidUserError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_ORDER_USER', 'Order must belong to a user.');
    }
}
