<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

/**
 * Every returned task has its project, assignee and tags loaded.
 */
interface TaskRepositoryInterface
{
    /**
     * Tasks in the project, newest first. Filters that are given are combined with AND.
     *
     * @return Collection<int, Task>
     */
    public function getForProject(
        Project $project,
        ?TaskStatus $status = null,
        ?TaskPriority $priority = null,
        ?string $search = null,
    ): Collection;

    /**
     * Tasks assigned to the user in any project, newest first, with the same filters.
     *
     * @return Collection<int, Task>
     */
    public function getAssignedTo(
        User $user,
        ?TaskStatus $status = null,
        ?TaskPriority $priority = null,
        ?string $search = null,
    ): Collection;

    /**
     * Number of tasks assigned to the user, leaving out those with the excluded status.
     */
    public function countAssignedTo(User $user, ?TaskStatus $excluding = null): int;

    public function findById(int $id): ?Task;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Task;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Task $task, array $attributes): Task;

    public function updateStatus(Task $task, TaskStatus $status): Task;

    /**
     * Soft deletes the task.
     */
    public function delete(Task $task): void;

    /**
     * Makes the given tags the task's only tags. An empty array removes them all.
     *
     * @param  array<int, int>  $tagIds
     */
    public function syncTags(Task $task, array $tagIds): Task;
}
