<?php

namespace Izumi\Backend\app\Models\CollectableVariant\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidImageUrlError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_VARIANT_IMAGE_URL', 'Variant image must be a valid URL');
    }
}