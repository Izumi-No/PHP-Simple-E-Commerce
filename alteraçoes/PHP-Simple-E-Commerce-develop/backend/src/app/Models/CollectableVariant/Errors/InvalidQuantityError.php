<?php

namespace Izumi\Backend\app\Models\CollectableVariant\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidQuantityError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_VARIANT_QUANTITY', 'Variant quantity must be a non-negative integer');
    }
}