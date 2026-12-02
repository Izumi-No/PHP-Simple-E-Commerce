<?php

namespace Izumi\Backend\app\Models\Order\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidTotalsError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_ORDER_TOTALS', 'Order totals must be greater than or equal to zero.');
    }
}
