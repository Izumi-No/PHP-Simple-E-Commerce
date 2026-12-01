<?php

namespace Izumi\Backend\app\Models\CollectableVariant\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidNameError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_VARIANT_NAME', 'Variant name is required and cannot be empty');
    }
}