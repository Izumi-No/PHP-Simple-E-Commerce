<?php

namespace Izumi\Backend\app\Models\Collectable\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidDescriptionError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_COLLECTABLE_DESCRIPTION', 'Collectable description is required and cannot be empty');
    }
}