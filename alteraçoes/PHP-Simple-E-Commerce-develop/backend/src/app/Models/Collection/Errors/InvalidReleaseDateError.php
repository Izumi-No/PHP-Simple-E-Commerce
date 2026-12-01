<?php

namespace Izumi\Backend\app\Models\Collection\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidReleaseDateError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_RELEASE_DATE', 'Release date must be a valid date in YYYY-MM-DD format');
    }
}