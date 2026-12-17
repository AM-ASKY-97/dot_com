<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface TaskRepositoryInterface
{
    /**
     * @return LengthAwarePaginator<int, Task>
     */
    public function paginateForProject(
        Project $project,
        ?TaskStatus $status = null,
        ?TaskPriority $priority = null,
        ?string $search = null,
        int $perPage = 10,
    ): LengthAwarePaginator;

    /**
     * @return LengthAwarePaginator<int, Task>
     */
    public function paginateAssignedTo(
        User $user,
        ?TaskStatus $status = null,
        ?TaskPriority $priority = null,
        ?string $search = null,
        int $perPage = 10,
    ): LengthAwarePaginator;

    public function countAssignedTo(User $user, ?TaskStatus $excluding = null): int;

    public function findById(int $id): ?Task;

    public function loadDetails(Task $task): Task;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Task;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Task $task, array $attributes): Task;

    public function updateStatus(Task $task, TaskStatus $status): Task;

    public function delete(Task $task): void;

    /**
     * @param  array<int, int>  $tagIds
     */
    public function syncTags(Task $task, array $tagIds): Task;
}
