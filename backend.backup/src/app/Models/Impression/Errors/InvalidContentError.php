<?php

namespace Izumi\Backend\app\Models\Impression\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidContentError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_IMPRESSION_CONTENT', 'Content cannot be empty if provided');
    }
}