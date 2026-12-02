<?php

namespace Izumi\Backend\app\Models\Order\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidStatusError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_ORDER_STATUS', 'Order status must be one of: pending, paid, expired, cancelled.');
    }
}
