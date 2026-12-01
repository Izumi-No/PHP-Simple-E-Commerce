<?php

namespace Izumi\Backend\app\Models\CollectableVariant\Errors;

use Izumi\Backend\app\Shared\Errors\Error;

final readonly class InvalidConditionError extends Error
{
    public function __construct()
    {
        parent::__construct('INVALID_VARIANT_CONDITION', 'Condition must be one of: Mint, Near Mint, Excellent, Good, Light Played, Played, Poor');
    }
}