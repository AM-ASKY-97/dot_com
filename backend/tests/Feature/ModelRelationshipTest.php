<?php

use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('links a project to its owner', function () {
    $owner = User::factory()->create();
    $project = Project::factory()->for($owner, 'owner')->create();
    Project::factory()->create();

    expect($owner->projects->modelKeys())->toBe([$project->id])
        ->and($project->owner->is($owner))->toBeTrue();
});

it('links a task to its project', function () {
    $project = Project::factory()->create();
    $task = Task::factory()->for($project)->create();
    Task::factory()->create();

    expect($project->tasks->modelKeys())->toBe([$task->id])
        ->and($task->project->is($project))->toBeTrue();
});

it('keeps tasks assigned to a user apart from tasks in projects the user owns', function () {
    $user = User::factory()->create();
    $ownedProject = Project::factory()->for($user, 'owner')->create();
    $taskInOwnedProject = Task::factory()->for($ownedProject)->create();
    $assignedTask = Task::factory()->for($user, 'assignee')->create();

    expect($user->assignedTasks->modelKeys())->toBe([$assignedTask->id])
        ->and($user->projectTasks->modelKeys())->toBe([$taskInOwnedProject->id])
        ->and($assignedTask->assignee->is($user))->toBeTrue();
});

it('links tasks and tags in both directions', function () {
    $task = Task::factory()->hasAttached(Tag::factory()->count(2))->create();

    expect($task->tags)->toHaveCount(2)
        ->and($task->tags->first()->tasks->modelKeys())->toBe([$task->id]);
});
