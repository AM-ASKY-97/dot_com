<?php

use App\Support\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();

        // There is no login page to redirect to: the SPA handles a 401 itself.
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Returning null leaves the exception to Laravel.
        $exceptions->render(function (Throwable $exception, Request $request): ?JsonResponse {
            if (! $request->is('api/*') || $exception instanceof HttpResponseException) {
                return null;
            }

            if ($exception instanceof ValidationException) {
                return ApiResponse::validationError($exception->errors(), Arr::first(Arr::flatten($exception->errors())));
            }

            if ($exception instanceof AuthenticationException) {
                return ApiResponse::error('Unauthenticated.', Response::HTTP_UNAUTHORIZED);
            }

            // HTTP exceptions (403, 404, 419, 429, ...) carry their status in getStatusCode(), not getCode().
            if ($exception instanceof HttpExceptionInterface) {
                $status = $exception->getStatusCode();
                $previous = $exception->getPrevious();

                // Laravel has already wrapped ModelNotFoundException in a 404 by the time this runs.
                $message = $previous instanceof ModelNotFoundException
                    ? class_basename($previous->getModel()).' not found.'
                    : ($exception->getMessage() ?: Response::$statusTexts[$status] ?? 'Error');

                return ApiResponse::error($message, $status)->withHeaders($exception->getHeaders());
            }

            // The message can contain SQL or file paths, so it is only shown while developing.
            return ApiResponse::error(
                config('app.debug') ? $exception->getMessage() : 'Something went wrong.',
                Response::HTTP_INTERNAL_SERVER_ERROR,
            );
        });
    })->create();
