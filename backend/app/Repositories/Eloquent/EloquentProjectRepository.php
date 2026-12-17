<?php

declare(strict_types=1);

namespace App\Repositories\Eloquent;

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\User;
use App\Repositories\Contracts\ProjectRepositoryInterface;
use Closure;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EloquentProjectRepository implements ProjectRepositoryInterface
{
    public function paginateForUser(User $user, int $perPage = 10): LengthAwarePaginator
    {
        return $user->projects()
            ->withCount($this->taskCounts())
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function countForUser(User $user): int
    {
        return $user->projects()->count();
    }

    public function findById(int $id): ?Project
    {
        return Project::find($id);
    }

    public function loadDetails(Project $project, ?TaskStatus $taskStatus = null): Project
    {
        return $project
            ->load([
                'owner',
                'tasks' => fn (HasMany $tasks) => $tasks
                    ->when($taskStatus, fn (Builder $query) => $query->where('status', $taskStatus))
                    ->orderByDesc('id'),
                'tasks.assignee',
                'tasks.tags',
            ])
            ->loadCount($this->taskCounts());
    }

    public function create(array $attributes): Project
    {
        return Project::create($attributes);
    }

    public function update(Project $project, array $attributes): Project
    {
        $project->update($attributes);

        return $project;
    }

    public function delete(Project $project): void
    {
        $project->delete();
    }

    /**
     * @return array<int|string, string|Closure>
     */
    private function taskCounts(): array
    {
        return [
            'tasks',
            'tasks as completed_tasks_count' => fn (Builder $query) => $query->where('status', TaskStatus::DONE),
        ];
    }
}
