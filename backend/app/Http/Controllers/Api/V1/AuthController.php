<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuthService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $login = $this->authService->register($request->validated());

        return ApiResponse::created($this->loginData($login), 'Registered successfully.');
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $login = $this->authService->login($request->validated('email'), $request->validated('password'));

        return ApiResponse::success($this->loginData($login), 'Logged in successfully.');
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->user());

        return ApiResponse::success(message: 'Logged out successfully.');
    }

    public function user(): JsonResponse
    {
        return ApiResponse::success(
            UserResource::make($this->authService->getAuthenticatedUser()),
            'User retrieved successfully.',
        );
    }

    /**
     * @param  array{user: User, token: string}  $login
     * @return array{user: UserResource, token: string, token_type: string}
     */
    private function loginData(array $login): array
    {
        return [
            'user' => UserResource::make($login['user']),
            'token' => $login['token'],
            'token_type' => 'Bearer',
        ];
    }
}
