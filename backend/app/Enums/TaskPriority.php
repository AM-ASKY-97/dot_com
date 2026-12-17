<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * Cases are declared from lowest to highest, because the database ENUM column
 * sorts by declaration order.
 */
enum TaskPriority: string
{
    case LOW = 'low';
    case MEDIUM = 'medium';
    case HIGH = 'high';
}
