<?php

namespace Izumi\Backend\app\Models\Impression\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidRatingError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_IMPRESSION_RATING', 'Rating must be an integer between 1 and 5');
    }
}