<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\TaskStatus;
use App\Models\User;
use App\Repositories\Contracts\ProjectRepositoryInterface;
use App\Repositories\Contracts\TaskRepositoryInterface;

class DashboardService
{
    public function __construct(
        private readonly ProjectRepositoryInterface $projects,
        private readonly TaskRepositoryInterface $tasks,
    ) {}

    /**
     * An open task is any assigned task that is not done.
     *
     * @return array{my_projects: int, assigned_tasks: int, my_open_tasks: int}
     */
    public function getDashboardStatistics(User $user): array
    {
        return [
            'my_projects' => $this->projects->countForUser($user),
            'assigned_tasks' => $this->tasks->countAssignedTo($user),
            'my_open_tasks' => $this->tasks->countAssignedTo($user, excluding: TaskStatus::DONE),
        ];
    }
}
