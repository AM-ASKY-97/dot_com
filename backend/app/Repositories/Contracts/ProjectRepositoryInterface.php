<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface ProjectRepositoryInterface
{
    /**
     * @return LengthAwarePaginator<int, Project>
     */
    public function paginateForUser(User $user, int $perPage = 10): LengthAwarePaginator;

    public function countForUser(User $user): int;

    public function findById(int $id): ?Project;

    public function loadDetails(Project $project, ?TaskStatus $taskStatus = null): Project;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Project;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Project $project, array $attributes): Project;

    public function delete(Project $project): void;
}
