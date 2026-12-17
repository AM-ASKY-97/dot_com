<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Repositories\Contracts\TaskRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class TaskService
{
    public function __construct(private readonly TaskRepositoryInterface $tasks) {}

    /**
     * @return LengthAwarePaginator<int, Task>
     */
    public function getProjectTasks(
        Project $project,
        ?TaskStatus $status = null,
        ?TaskPriority $priority = null,
        ?string $search = null,
    ): LengthAwarePaginator {
        return $this->tasks->paginateForProject($project, $status, $priority, $search);
    }

    /**
     * @return LengthAwarePaginator<int, Task>
     */
    public function getMyTasks(
        User $user,
        ?TaskStatus $status = null,
        ?TaskPriority $priority = null,
        ?string $search = null,
    ): LengthAwarePaginator {
        return $this->tasks->paginateAssignedTo($user, $status, $priority, $search);
    }

    /**
     * The task with its project, assignee and tags.
     */
    public function getTask(Task $task): Task
    {
        return $this->tasks->loadDetails($task);
    }

    /**
     * Creates the task and its tag links together, or neither.
     *
     * The project always comes from the caller, never from the submitted attributes.
     *
     * @param  array<string, mixed>  $attributes  Task columns, plus an optional "tags" list of tag IDs.
     */
    public function createTask(int $projectId, array $attributes): Task
    {
        return DB::transaction(function () use ($projectId, $attributes): Task {
            $task = $this->tasks->create([...Arr::except($attributes, 'tags'), 'project_id' => $projectId]);

            return $this->syncSubmittedTags($task, $attributes);
        });
    }

    /**
     * Leaves the tags alone when "tags" is not sent, and removes them all when it is null or empty.
     *
     * @param  array<string, mixed>  $attributes  Task columns, plus an optional "tags" list of tag IDs.
     */
    public function updateTask(Task $task, array $attributes): Task
    {
        return DB::transaction(
            fn (): Task => $this->syncSubmittedTags($this->tasks->update($task, Arr::except($attributes, 'tags')), $attributes),
        );
    }

    public function updateTaskStatus(Task $task, TaskStatus $status): Task
    {
        return $this->tasks->updateStatus($task, $status);
    }

    public function deleteTask(Task $task): void
    {
        $this->tasks->delete($task);
    }

    /**
     * Makes the given tags the task's only tags.
     *
     * @param  array<int, int>  $tagIds
     */
    public function synchronizeTaskTags(Task $task, array $tagIds): Task
    {
        return DB::transaction(fn (): Task => $this->tasks->syncTags($task, $tagIds));
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function syncSubmittedTags(Task $task, array $attributes): Task
    {
        if (! array_key_exists('tags', $attributes)) {
            return $task;
        }

        return $this->tasks->syncTags($task, $attributes['tags'] ?? []);
    }
}
