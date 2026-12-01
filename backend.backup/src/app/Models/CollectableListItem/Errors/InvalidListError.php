<?php

namespace Izumi\Backend\app\Models\CollectableListItem\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidListError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_LIST_ID', 'List ID is required and must be a valid UUID');
    }
}