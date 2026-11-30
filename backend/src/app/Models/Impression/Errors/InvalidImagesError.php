<?php

namespace Izumi\Backend\app\Models\Impression\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidImagesError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_IMPRESSION_IMAGES', 'Images must be an array of valid URLs');
    }
}