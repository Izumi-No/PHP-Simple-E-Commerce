<?php

namespace Izumi\Backend\app\Models\CollectableVariant\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidPriceOverrideError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_VARIANT_PRICE_OVERRIDE', 'Price override must be a non-negative number');
    }
}