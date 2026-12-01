<?php

namespace Izumi\Backend\app\Models\Collectable\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidPriceError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_COLLECTABLE_PRICE', 'Collectable price must be a non-negative number');
    }
}