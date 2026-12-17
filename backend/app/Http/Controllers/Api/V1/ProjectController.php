<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Enums\TaskStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Project\IndexProjectRequest;
use App\Http\Requests\Project\ShowProjectRequest;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Services\ProjectService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class ProjectController extends Controller implements HasMiddleware
{
    public function __construct(private readonly ProjectService $projectService) {}

    /**
     * ProjectPolicy runs as middleware, so a user without access gets 403 before any input is validated.
     *
     * @return array<int, Middleware>
     */
    public static function middleware(): array
    {
        return [
            new Middleware('can:view,project', only: ['show']),
            new Middleware('can:update,project', only: ['update']),
            new Middleware('can:delete,project', only: ['destroy']),
        ];
    }

    public function index(IndexProjectRequest $request): JsonResponse
    {
        return ApiResponse::paginated(
            $this->projectService->getMyProjects($request->user()),
            ProjectResource::class,
            'Projects retrieved successfully.',
        );
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $project = $this->projectService->createProject($request->user()->id, $request->validated());

        return ApiResponse::created(ProjectResource::make($project), 'Project created successfully.');
    }

    public function show(ShowProjectRequest $request, Project $project): JsonResponse
    {
        $project = $this->projectService->getProject($project, $request->enum('status', TaskStatus::class));

        return ApiResponse::success(ProjectResource::make($project), 'Project retrieved successfully.');
    }

    public function update(UpdateProjectRequest $request, Project $project): JsonResponse
    {
        $project = $this->projectService->updateProject($project, $request->validated());

        return ApiResponse::success(ProjectResource::make($project), 'Project updated successfully.');
    }

    public function destroy(Project $project): JsonResponse
    {
        $this->projectService->deleteProject($project);

        return ApiResponse::success(message: 'Project deleted successfully.');
    }
}
