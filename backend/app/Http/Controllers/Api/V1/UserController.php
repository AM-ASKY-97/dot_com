<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserSummaryResource;
use App\Services\UserService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

/**
 * Any logged in user can list the users, because a task can be assigned to anyone.
 */
class UserController extends Controller
{
    public function __construct(private readonly UserService $userService) {}

    public function index(): JsonResponse
    {
        return ApiResponse::success(
            UserSummaryResource::collection($this->userService->getUsers()),
            'Users retrieved successfully.',
        );
    }
}
