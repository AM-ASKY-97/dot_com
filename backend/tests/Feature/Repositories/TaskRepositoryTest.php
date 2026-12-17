<?php

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use App\Repositories\Contracts\TaskRepositoryInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->tasks = app(TaskRepositoryInterface::class);
});

it('returns only the tasks of the project, newest first', function () {
    $project = Project::factory()->create();
    $tasks = Task::factory()->count(2)->for($project)->create();
    Task::factory()->create();

    expect($this->tasks->paginateForProject($project)->modelKeys())->toBe([$tasks[1]->id, $tasks[0]->id]);
});

it('returns only the tasks assigned to the user, with filters applied', function () {
    $user = User::factory()->create();
    $done = Task::factory()->for($user, 'assignee')->create(['status' => TaskStatus::DONE]);
    $todo = Task::factory()->for($user, 'assignee')->create(['status' => TaskStatus::TODO]);
    Task::factory()->create(['status' => TaskStatus::DONE]);

    expect($this->tasks->paginateAssignedTo($user)->modelKeys())->toBe([$todo->id, $done->id])
        ->and($this->tasks->paginateAssignedTo($user, status: TaskStatus::DONE)->modelKeys())->toBe([$done->id]);
});

it('filters project tasks', function (array $filters, array $expectedTitles) {
    $project = Project::factory()->create();
    Task::factory()->for($project)->createMany([
        ['title' => 'Fix login', 'status' => TaskStatus::TODO, 'priority' => TaskPriority::HIGH],
        ['title' => 'Fix logout', 'status' => TaskStatus::DONE, 'priority' => TaskPriority::HIGH],
        ['title' => 'Reach 50% coverage', 'status' => TaskStatus::TODO, 'priority' => TaskPriority::LOW],
        ['title' => 'Reach 500 users', 'status' => TaskStatus::DONE, 'priority' => TaskPriority::LOW],
    ]);

    $titles = $this->tasks->paginateForProject($project, ...$filters)->pluck('title')->sort()->values()->all();

    expect($titles)->toBe($expectedTitles);
})->with([
    'status' => [['status' => TaskStatus::TODO], ['Fix login', 'Reach 50% coverage']],
    'priority' => [['priority' => TaskPriority::HIGH], ['Fix login', 'Fix logout']],
    'search, ignoring case' => [['search' => 'LOGIN'], ['Fix login']],
    'search with a literal percent sign' => [['search' => '50%'], ['Reach 50% coverage']],
    'blank search' => [['search' => ' '], ['Fix login', 'Fix logout', 'Reach 50% coverage', 'Reach 500 users']],
    'all combined' => [
        ['status' => TaskStatus::DONE, 'priority' => TaskPriority::HIGH, 'search' => 'fix'],
        ['Fix logout'],
    ],
]);

it('loads a page of tasks with their relations in five queries however many there are', function () {
    $project = Project::factory()->create();
    Task::factory()->count(5)->for($project)->for(User::factory(), 'assignee')->hasAttached(Tag::factory())->create();
    $this->expectsDatabaseQueryCount(5);

    $tasks = $this->tasks->paginateForProject($project);

    expect($tasks)->toHaveCount(5);
    foreach ($tasks as $task) {
        expect($task->project->is($project))->toBeTrue()
            ->and($task->assignee)->not->toBeNull()
            ->and($task->tags)->toHaveCount(1);
    }
});

it('finds a task with its relations and returns null when there is none', function () {
    $task = Task::factory()->create();

    $found = $this->tasks->findById($task->id);

    expect(array_keys($found->getRelations()))->toBe(['project', 'assignee', 'tags'])
        ->and($this->tasks->findById($task->id + 1))->toBeNull();
});

it('creates a task with the default status and priority', function () {
    $project = Project::factory()->create();

    $task = $this->tasks->create(['project_id' => $project->id, 'title' => 'Write docs']);

    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'status' => 'todo', 'priority' => 'medium']);
});

it('returns the new assignee after a task is reassigned', function () {
    $task = $this->tasks->findById(Task::factory()->for(User::factory(), 'assignee')->create()->id);
    $newAssignee = User::factory()->create();

    $updated = $this->tasks->update($task, ['assigned_to' => $newAssignee->id]);

    expect($updated->assignee->is($newAssignee))->toBeTrue();
});

it('updates only the status', function () {
    $task = Task::factory()->create(['title' => 'Write docs', 'status' => TaskStatus::TODO]);

    $this->tasks->updateStatus($task, TaskStatus::DONE);

    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'title' => 'Write docs', 'status' => 'done']);
});

it('soft deletes a task', function () {
    $task = Task::factory()->create();

    $this->tasks->delete($task);

    $this->assertSoftDeleted($task);
});

it('replaces the tags of a task and clears them with an empty list', function () {
    $task = Task::factory()->hasAttached(Tag::factory())->create()->load('tags');
    $newTag = Tag::factory()->create();

    expect($this->tasks->syncTags($task, [$newTag->id])->tags->modelKeys())->toBe([$newTag->id])
        ->and($this->tasks->syncTags($task, [])->tags)->toBeEmpty();
});
