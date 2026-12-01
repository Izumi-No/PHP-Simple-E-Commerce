<?php

namespace Izumi\Backend\app\Models\CollectableListItem\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidQuantityError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_LIST_ITEM_QUANTITY', 'Quantity must be a positive integer');
    }
}