<?php

namespace Izumi\Backend\app\Models\CollectableList\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidUserError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_USER_ID', 'User ID is required and must be a valid UUID');
    }
}