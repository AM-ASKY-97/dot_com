<?php

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\TaskResource;
use App\Http\Resources\UserResource;
use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('exposes only public user fields', function () {
    $user = User::factory()->create();

    $json = UserResource::make($user)->response()->getData(true)['data'];

    expect(array_keys($json))->toBe(['id', 'name', 'email', 'phone', 'created_at']);
});

it('omits relationships that are not loaded and does not query for them', function () {
    $task = Task::factory()->create()->fresh();
    $this->expectsDatabaseQueryCount(0);

    $json = TaskResource::make($task)->response()->getData(true)['data'];

    expect($json)->not->toHaveKeys(['project', 'assignee', 'tags']);
});

it('includes loaded relationships and plain enum and date values', function () {
    $task = Task::factory()->hasAttached(Tag::factory()->state(['name' => 'Bug']))->create([
        'status' => TaskStatus::DONE,
        'priority' => TaskPriority::LOW,
        'due_date' => '2027-01-31',
    ]);

    $json = TaskResource::make($task->load(['project', 'assignee', 'tags']))->response()->getData(true)['data'];

    expect($json)
        ->status->toBe('done')
        ->priority->toBe('low')
        ->due_date->toBe('2027-01-31')
        ->assignee->toBeNull()
        ->and($json['project']['id'])->toBe($task->project_id)
        ->and($json['tags'][0]['name'])->toBe('Bug');
});

it('includes the owner, tasks and task count of a project when loaded', function () {
    $project = Project::factory()->has(Task::factory()->count(2))->create();

    $json = ProjectResource::make($project->load(['owner', 'tasks'])->loadCount('tasks'))->response()->getData(true)['data'];

    expect($json['tasks'])->toHaveCount(2)
        ->and($json['tasks_count'])->toBe(2)
        ->and($json['owner'])->not->toHaveKey('password');
});
