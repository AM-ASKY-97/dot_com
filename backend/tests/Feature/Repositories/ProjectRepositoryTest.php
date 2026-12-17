<?php

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use App\Repositories\Contracts\ProjectRepositoryInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->projects = app(ProjectRepositoryInterface::class);
});

it('returns the projects a user owns in pages of 10, newest first', function () {
    $user = User::factory()->create();
    $projects = Project::factory()->count(11)->for($user, 'owner')->create();
    Project::factory()->create();

    $page = $this->projects->paginateForUser($user);

    expect($page->total())->toBe(11)
        ->and($page->items())->toHaveCount(10)
        ->and($page->items()[0]->is($projects->last()))->toBeTrue();
});

it('counts total and completed tasks without soft deleted ones', function () {
    $project = Project::factory()->create();
    Task::factory()->for($project)->count(2)->create(['status' => TaskStatus::DONE]);
    Task::factory()->for($project)->create(['status' => TaskStatus::TODO]);
    Task::factory()->for($project)->trashed()->create(['status' => TaskStatus::DONE]);

    $listed = $this->projects->paginateForUser($project->owner)->items()[0];
    $details = $this->projects->findWithTasks($project->id);

    expect($listed)->tasks_count->toBe(3)->completed_tasks_count->toBe(2)
        ->and($details)->tasks_count->toBe(3)->completed_tasks_count->toBe(2);
});

it('lists any number of projects with counts in two queries', function () {
    $user = User::factory()->create();
    Project::factory()->count(5)->for($user, 'owner')->has(Task::factory()->count(2))->create();
    $this->expectsDatabaseQueryCount(2);

    $this->projects->paginateForUser($user);
});

it('loads project details in five queries however many tasks there are', function () {
    $project = Project::factory()->create();
    Task::factory()->count(5)->for($project)->for(User::factory(), 'assignee')->hasAttached(Tag::factory())->create();
    $this->expectsDatabaseQueryCount(5);

    $details = $this->projects->findWithTasks($project->id);

    expect($details->relationLoaded('owner'))->toBeTrue()
        ->and($details->tasks)->toHaveCount(5)
        ->each(fn ($task) => $task->assignee->not->toBeNull()->and($task->value->tags)->toHaveCount(1));
});

it('returns null for a project that does not exist', function () {
    expect($this->projects->findById(999))->toBeNull()
        ->and($this->projects->findWithTasks(999))->toBeNull();
});

it('creates, updates and deletes a project', function () {
    $project = $this->projects->create(['user_id' => User::factory()->create()->id, 'name' => 'Website']);
    expect($this->projects->findById($project->id)->name)->toBe('Website');

    $this->projects->update($project, ['name' => 'Mobile app']);
    expect($this->projects->findById($project->id)->name)->toBe('Mobile app');

    $this->projects->delete($project);
    $this->assertModelMissing($project);
});
