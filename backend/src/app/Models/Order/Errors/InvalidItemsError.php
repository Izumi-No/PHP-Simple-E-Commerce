<?php

namespace Izumi\Backend\app\Models\Order\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidItemsError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_ORDER_ITEMS', 'Order must contain at least one item.');
    }
}
