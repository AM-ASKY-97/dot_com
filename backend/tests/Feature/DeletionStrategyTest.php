<?php

use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('deletes the tasks of a deleted project, including soft deleted ones', function () {
    $project = Project::factory()->create();
    $task = Task::factory()->for($project)->hasAttached(Tag::factory())->create();
    $trashedTask = Task::factory()->for($project)->trashed()->create();

    $project->delete();

    $this->assertModelMissing($task);
    $this->assertModelMissing($trashedTask);
    $this->assertDatabaseEmpty('tag_task');
});

it('unassigns the tasks of a deleted user', function () {
    $user = User::factory()->create();
    $task = Task::factory()->for($user, 'assignee')->create();

    $user->delete();

    $this->assertModelMissing($user);
    expect($task->refresh()->assigned_to)->toBeNull();
});

it('refuses to delete a user who owns projects', function () {
    $project = Project::factory()->create();

    expect(fn () => $project->owner->delete())->toThrow(QueryException::class);

    $this->assertModelExists($project->owner);
});

it('detaches a deleted tag and keeps the task', function () {
    $task = Task::factory()->hasAttached(Tag::factory())->create();

    $task->tags->first()->delete();

    $this->assertDatabaseEmpty('tag_task');
    $this->assertModelExists($task);
});

it('rejects attaching the same tag to a task twice', function () {
    $task = Task::factory()->hasAttached(Tag::factory())->create();
    $tag = $task->tags->first();

    expect(fn () => $task->tags()->attach($tag))->toThrow(QueryException::class);
});

it('hides a soft deleted task until it is restored', function () {
    $task = Task::factory()->create();

    $task->delete();

    $this->assertSoftDeleted($task);
    expect(Task::find($task->id))->toBeNull();

    $task->restore();

    expect(Task::find($task->id))->not->toBeNull();
});
