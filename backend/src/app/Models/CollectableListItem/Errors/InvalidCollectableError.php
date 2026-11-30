<?php

namespace Izumi\Backend\app\Models\CollectableListItem\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidCollectableError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_COLLECTABLE_ID', 'Collectable ID is required and must be a valid UUID');
    }
}