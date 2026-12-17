<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = $this->authService->register($request->validated());

        return ApiResponse::created(UserResource::make($user), 'Registered successfully.');
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = $this->authService->login($request->validated('email'), $request->validated('password'));

        return ApiResponse::success(UserResource::make($user), 'Logged in successfully.');
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return ApiResponse::success(message: 'Logged out successfully.');
    }

    public function user(): JsonResponse
    {
        return ApiResponse::success(
            UserResource::make($this->authService->getAuthenticatedUser()),
            'User retrieved successfully.',
        );
    }
}
