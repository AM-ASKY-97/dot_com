<?php

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Services\ProjectService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->service = app(ProjectService::class);
});

it('creates a project for the given owner and ignores a submitted owner', function () {
    [$owner, $otherUser] = User::factory()->count(2)->create();

    $project = $this->service->createProject($owner->id, ['name' => 'Website', 'user_id' => $otherUser->id]);

    $this->assertDatabaseHas('projects', ['id' => $project->id, 'name' => 'Website', 'user_id' => $owner->id]);
});

it('returns only the projects the user owns', function () {
    $project = Project::factory()->create();
    Project::factory()->create();

    expect($this->service->getMyProjects($project->owner)->pluck('id')->all())->toBe([$project->id]);
});

it('returns a project with its tasks', function () {
    $project = Project::factory()->has(Task::factory()->count(2))->create();

    expect($this->service->getProject($project->id)->tasks)->toHaveCount(2);
});

it('throws when the project does not exist', function () {
    expect(fn () => $this->service->getProject(999))->toThrow(ModelNotFoundException::class);
});

it('updates and deletes a project', function () {
    $project = Project::factory()->create();

    expect($this->service->updateProject($project, ['name' => 'Renamed'])->fresh()->name)->toBe('Renamed');

    $this->service->deleteProject($project);
    $this->assertModelMissing($project);
});
