<?php

declare(strict_types=1);

namespace App\Repositories\Eloquent;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Repositories\Contracts\TaskRepositoryInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EloquentTaskRepository implements TaskRepositoryInterface
{
    private const array RELATIONS = ['project', 'assignee', 'tags'];

    public function getForProject(
        Project $project,
        ?TaskStatus $status = null,
        ?TaskPriority $priority = null,
        ?string $search = null,
    ): Collection {
        return $this->getFiltered($project->tasks(), $status, $priority, $search);
    }

    public function getAssignedTo(
        User $user,
        ?TaskStatus $status = null,
        ?TaskPriority $priority = null,
        ?string $search = null,
    ): Collection {
        return $this->getFiltered($user->assignedTasks(), $status, $priority, $search);
    }

    public function countAssignedTo(User $user, ?TaskStatus $excluding = null): int
    {
        return $user->assignedTasks()
            ->when($excluding, fn (Builder $query) => $query->whereNot('status', $excluding))
            ->count();
    }

    public function findById(int $id): ?Task
    {
        return Task::with(self::RELATIONS)->find($id);
    }

    public function create(array $attributes): Task
    {
        return Task::create($attributes)->load(self::RELATIONS);
    }

    public function update(Task $task, array $attributes): Task
    {
        $task->update($attributes);

        // Reloaded because a changed project_id or assigned_to leaves the old relation in memory.
        return $task->load(self::RELATIONS);
    }

    public function updateStatus(Task $task, TaskStatus $status): Task
    {
        return $this->update($task, ['status' => $status]);
    }

    public function delete(Task $task): void
    {
        $task->delete();
    }

    public function syncTags(Task $task, array $tagIds): Task
    {
        $task->tags()->sync($tagIds);

        return $task->load(self::RELATIONS);
    }

    /**
     * @param  HasMany<Task, covariant Project|User>  $tasks
     * @return Collection<int, Task>
     */
    private function getFiltered(
        HasMany $tasks,
        ?TaskStatus $status,
        ?TaskPriority $priority,
        ?string $search,
    ): Collection {
        return $tasks
            ->with(self::RELATIONS)
            ->when($status, fn (Builder $query) => $query->where('status', $status))
            ->when($priority, fn (Builder $query) => $query->where('priority', $priority))
            ->when(filled($search), fn (Builder $query) => $query->whereLike('title', $this->containsPattern($search)))
            ->orderByDesc('id')
            ->get();
    }

    /**
     * Escapes LIKE wildcards, so searching for "50%" matches that literal text.
     */
    private function containsPattern(string $search): string
    {
        return '%'.addcslashes($search, '\\%_').'%';
    }
}
