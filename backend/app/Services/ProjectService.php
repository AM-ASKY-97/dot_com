<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\User;
use App\Repositories\Contracts\ProjectRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class ProjectService
{
    public function __construct(private readonly ProjectRepositoryInterface $projects) {}

    /**
     * @return LengthAwarePaginator<int, Project>
     */
    public function getMyProjects(User $user): LengthAwarePaginator
    {
        return $this->projects->paginateForUser($user);
    }

    /**
     * The project with its owner, task counts and tasks, optionally only those with the given status.
     */
    public function getProject(Project $project, ?TaskStatus $taskStatus = null): Project
    {
        return $this->projects->loadDetails($project, $taskStatus);
    }

    /**
     * The owner always comes from the caller, never from the submitted attributes.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function createProject(int $ownerId, array $attributes): Project
    {
        return $this->projects->create([...$attributes, 'user_id' => $ownerId]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function updateProject(Project $project, array $attributes): Project
    {
        return $this->projects->update($project, $attributes);
    }

    public function deleteProject(Project $project): void
    {
        $this->projects->delete($project);
    }
}
