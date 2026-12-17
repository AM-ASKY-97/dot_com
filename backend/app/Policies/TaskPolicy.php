<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;

/**
 * The project owner manages its tasks. The assignee can only view a task and change its status.
 */
class TaskPolicy
{
    public function viewAny(User $user, Project $project): bool
    {
        return $this->ownsProject($user, $project);
    }

    public function create(User $user, Project $project): bool
    {
        return $this->ownsProject($user, $project);
    }

    public function view(User $user, Task $task): bool
    {
        return $this->isAssignee($user, $task) || $this->ownsProject($user, $task->project);
    }

    public function update(User $user, Task $task): bool
    {
        return $this->ownsProject($user, $task->project);
    }

    public function updateStatus(User $user, Task $task): bool
    {
        return $this->isAssignee($user, $task) || $this->ownsProject($user, $task->project);
    }

    public function delete(User $user, Task $task): bool
    {
        return $this->ownsProject($user, $task->project);
    }

    private function ownsProject(User $user, Project $project): bool
    {
        return $user->id === $project->user_id;
    }

    private function isAssignee(User $user, Task $task): bool
    {
        return $user->id === $task->assigned_to;
    }
}
