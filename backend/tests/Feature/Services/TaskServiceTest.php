<?php

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use App\Services\TaskService;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->service = app(TaskService::class);
});

it('creates a task with its tags', function () {
    $tags = Tag::factory()->count(2)->create();

    $task = $this->service->createTask([
        'project_id' => Project::factory()->create()->id,
        'title' => 'Write docs',
        'tags' => $tags->modelKeys(),
    ]);

    $this->assertModelExists($task);
    expect($task->tags->modelKeys())->toEqualCanonicalizing($tags->modelKeys());
});

it('creates a task without tags', function (array $tagInput) {
    $task = $this->service->createTask([
        'project_id' => Project::factory()->create()->id,
        'title' => 'Write docs',
        ...$tagInput,
    ]);

    expect($task->tags)->toBeEmpty();
})->with(['not sent' => [[]], 'null' => [['tags' => null]]]);

it('does not keep the task when attaching its tags fails', function () {
    $attributes = ['project_id' => Project::factory()->create()->id, 'title' => 'Write docs', 'tags' => [999]];

    expect(fn () => $this->service->createTask($attributes))->toThrow(QueryException::class);

    $this->assertDatabaseEmpty('tasks');
});

it('undoes the whole update when changing the tags fails', function () {
    $task = Task::factory()->hasAttached(Tag::factory())->create(['title' => 'Original']);

    expect(fn () => $this->service->updateTask($task, ['title' => 'Changed', 'tags' => [999]]))
        ->toThrow(QueryException::class);

    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'title' => 'Original']);
    $this->assertDatabaseCount('tag_task', 1);
});

it('changes tags on update only when they are sent', function (array $tagInput, int $expectedTags) {
    $task = Task::factory()->hasAttached(Tag::factory())->create();

    $updated = $this->service->updateTask($task, ['title' => 'Changed', ...$tagInput]);

    expect($updated->fresh())
        ->title->toBe('Changed')
        ->tags->toHaveCount($expectedTags);
})->with([
    'not sent' => [[], 1],
    'empty' => [['tags' => []], 0],
    'null' => [['tags' => null], 0],
]);

it('replaces the tags of a task', function () {
    $task = Task::factory()->hasAttached(Tag::factory())->create();
    $newTag = Tag::factory()->create();

    expect($this->service->synchronizeTaskTags($task, [$newTag->id])->tags->modelKeys())->toBe([$newTag->id]);
});

it('keeps the old tags when replacing them fails', function () {
    $task = Task::factory()->hasAttached(Tag::factory())->create();

    expect(fn () => $this->service->synchronizeTaskTags($task, [999]))->toThrow(QueryException::class);

    $this->assertDatabaseCount('tag_task', 1);
});

it('applies every filter to project tasks and to my tasks', function () {
    $user = User::factory()->create();
    $project = Project::factory()->create();
    $matching = ['title' => 'Fix login', 'status' => TaskStatus::TODO, 'priority' => TaskPriority::HIGH];
    $tasks = Task::factory()->for($project)->for($user, 'assignee')->createMany([
        $matching,
        [...$matching, 'title' => 'Other'],
        [...$matching, 'status' => TaskStatus::DONE],
        [...$matching, 'priority' => TaskPriority::LOW],
    ]);
    $filters = [TaskStatus::TODO, TaskPriority::HIGH, 'login'];

    expect($this->service->getProjectTasks($project, ...$filters)->modelKeys())->toBe([$tasks[0]->id])
        ->and($this->service->getMyTasks($user, ...$filters)->modelKeys())->toBe([$tasks[0]->id]);
});

it('updates the status and soft deletes a task', function () {
    $task = Task::factory()->create(['status' => TaskStatus::TODO]);

    expect($this->service->updateTaskStatus($task, TaskStatus::DONE)->fresh()->status)->toBe(TaskStatus::DONE);

    $this->service->deleteTask($task);
    $this->assertSoftDeleted($task);
});
