<?php

namespace Izumi\Backend\app\Models\CollectableListItem\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidVariantError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_VARIANT_ID', 'Variant ID must be a valid UUID if provided');
    }
}