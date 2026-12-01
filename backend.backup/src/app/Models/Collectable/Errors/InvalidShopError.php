<?php

namespace Izumi\Backend\app\Models\Collectable\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidShopError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_SHOP_ID', 'Shop ID is required and must be a valid UUID');
    }
}