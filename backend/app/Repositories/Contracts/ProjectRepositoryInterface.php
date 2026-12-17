<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Models\Project;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface ProjectRepositoryInterface
{
    /**
     * Projects owned by the user, newest first, with tasks_count and completed_tasks_count.
     *
     * @return LengthAwarePaginator<int, Project>
     */
    public function paginateForUser(User $user, int $perPage = 10): LengthAwarePaginator;

    public function countForUser(User $user): int;

    public function findById(int $id): ?Project;

    /**
     * The project with its owner, tasks (each with assignee and tags) and both task counts.
     */
    public function findWithTasks(int $id): ?Project;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Project;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Project $project, array $attributes): Project;

    /**
     * Permanently deletes the project and, through the foreign key, its tasks.
     */
    public function delete(Project $project): void;
}
