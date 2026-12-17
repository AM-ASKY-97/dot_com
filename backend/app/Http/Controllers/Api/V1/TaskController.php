<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Enums\TaskStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Task\FilterTasksRequest;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Requests\Task\UpdateTaskStatusRequest;
use App\Http\Resources\TaskResource;
use App\Models\Project;
use App\Models\Task;
use App\Services\TaskService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class TaskController extends Controller implements HasMiddleware
{
    public function __construct(private readonly TaskService $taskService) {}

    /**
     * TaskPolicy runs as middleware, so a user without access gets 403 before any input is validated.
     *
     * myTasks needs no rule, because it only returns the tasks of the logged in user.
     *
     * @return array<int, Middleware>
     */
    public static function middleware(): array
    {
        return [
            new Middleware('can:viewAny,'.Task::class.',project', only: ['index']),
            new Middleware('can:create,'.Task::class.',project', only: ['store']),
            new Middleware('can:view,task', only: ['show']),
            new Middleware('can:update,task', only: ['update']),
            new Middleware('can:updateStatus,task', only: ['updateStatus']),
            new Middleware('can:delete,task', only: ['destroy']),
        ];
    }

    public function index(FilterTasksRequest $request, Project $project): JsonResponse
    {
        return ApiResponse::paginated(
            $this->taskService->getProjectTasks($project, ...$request->filters()),
            TaskResource::class,
            'Tasks retrieved successfully.',
        );
    }

    public function myTasks(FilterTasksRequest $request): JsonResponse
    {
        return ApiResponse::paginated(
            $this->taskService->getMyTasks($request->user(), ...$request->filters()),
            TaskResource::class,
            'My tasks retrieved successfully.',
        );
    }

    public function store(StoreTaskRequest $request, Project $project): JsonResponse
    {
        $task = $this->taskService->createTask($project->id, $request->validated());

        return ApiResponse::created(TaskResource::make($task), 'Task created successfully.');
    }

    public function show(Project $project, Task $task): JsonResponse
    {
        return ApiResponse::success(
            TaskResource::make($this->taskService->getTask($task)),
            'Task retrieved successfully.',
        );
    }

    public function update(UpdateTaskRequest $request, Project $project, Task $task): JsonResponse
    {
        $task = $this->taskService->updateTask($task, $request->validated());

        return ApiResponse::success(TaskResource::make($task), 'Task updated successfully.');
    }

    /**
     * Passes on nothing but the status, whatever else the request contains.
     */
    public function updateStatus(UpdateTaskStatusRequest $request, Task $task): JsonResponse
    {
        $task = $this->taskService->updateTaskStatus($task, $request->enum('status', TaskStatus::class));

        return ApiResponse::success(TaskResource::make($task), 'Task status updated successfully.');
    }

    public function destroy(Project $project, Task $task): JsonResponse
    {
        $this->taskService->deleteTask($task);

        return ApiResponse::success(message: 'Task deleted successfully.');
    }
}
