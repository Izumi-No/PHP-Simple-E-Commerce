<?php

namespace Izumi\Backend\app\Models\CollectableList\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidTypeError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_LIST_TYPE', 'List type must be either "cart" or "wishlist"');
    }
}