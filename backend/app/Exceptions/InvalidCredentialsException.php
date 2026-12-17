<?php

declare(strict_types=1);

namespace App\Exceptions;

use App\Support\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class InvalidCredentialsException extends AuthenticationException
{
    public function __construct()
    {
        parent::__construct(__('auth.failed'));
    }

    /**
     * Keyed by "email", like a validation error, so a form can show it beside that field.
     */
    public function render(): JsonResponse
    {
        return ApiResponse::error(
            $this->getMessage(),
            Response::HTTP_UNAUTHORIZED,
            ['email' => [$this->getMessage()]],
        );
    }
}
