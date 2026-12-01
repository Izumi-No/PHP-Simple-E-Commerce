<?php

namespace Izumi\Backend\app\Models\Collection\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidImageUrlError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_COLLECTION_IMAGE_URL', 'Collection image must be a valid URL');
    }
}