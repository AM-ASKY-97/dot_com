<?php

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    [$this->owner, $this->assignee, $this->otherUser] = User::factory()->count(3)->create();
    $this->project = Project::factory()->for($this->owner, 'owner')->create();
    $this->task = Task::factory()->for($this->project)->for($this->assignee, 'assignee')->create([
        'title' => 'Fix login',
        'status' => TaskStatus::TODO,
        'priority' => TaskPriority::LOW,
    ]);
    $this->tasksUrl = "/api/v1/projects/{$this->project->id}/tasks";
    $this->taskUrl = "{$this->tasksUrl}/{$this->task->id}";
    $this->statusUrl = "/api/v1/tasks/{$this->task->id}/status";
});

it('enforces who can do what with a task', function (string $user, string $action, int $expectedStatus) {
    [$method, $url, $payload] = match ($action) {
        'list' => ['GET', $this->tasksUrl, []],
        'create' => ['POST', $this->tasksUrl, ['title' => 'New']],
        'view' => ['GET', $this->taskUrl, []],
        'replace' => ['PUT', $this->taskUrl, ['title' => 'New']],
        'update' => ['PATCH', $this->taskUrl, ['title' => 'New']],
        'status' => ['PATCH', $this->statusUrl, ['status' => 'done']],
        'delete' => ['DELETE', $this->taskUrl, []],
    };

    $this->actingAs($this->{$user})->json($method, $url, $payload)->assertStatus($expectedStatus);
})->with([
    ['owner', 'list', 200],
    ['owner', 'create', 201],
    ['owner', 'view', 200],
    ['owner', 'replace', 200],
    ['owner', 'update', 200],
    ['owner', 'status', 200],
    ['owner', 'delete', 200],
    ['assignee', 'list', 403],
    ['assignee', 'create', 403],
    ['assignee', 'view', 200],
    ['assignee', 'replace', 403],
    ['assignee', 'update', 403],
    ['assignee', 'status', 200],
    ['assignee', 'delete', 403],
    ['otherUser', 'list', 403],
    ['otherUser', 'create', 403],
    ['otherUser', 'view', 403],
    ['otherUser', 'replace', 403],
    ['otherUser', 'update', 403],
    ['otherUser', 'status', 403],
    ['otherUser', 'delete', 403],
]);

it('changes only the status when the assignee submits other fields too', function () {
    $tag = Tag::factory()->create();
    $before = $this->task->fresh()->getAttributes();

    $this->actingAs($this->assignee)->patchJson($this->statusUrl, [
        'status' => 'done',
        'title' => 'Hacked',
        'description' => 'Hacked',
        'priority' => 'high',
        'due_date' => '2030-01-01',
        'project_id' => Project::factory()->create()->id,
        'assigned_to' => $this->otherUser->id,
        'tags' => [$tag->id],
    ])
        ->assertOk()
        ->assertJsonPath('message', 'Task status updated successfully.')
        ->assertJsonPath('data.status', 'done');

    $after = $this->task->fresh()->getAttributes();
    expect(array_diff_key($after, ['status' => 0, 'updated_at' => 0]))
        ->toBe(array_diff_key($before, ['status' => 0, 'updated_at' => 0]))
        ->and($after['status'])->toBe('done');
    $this->assertDatabaseEmpty('tag_task');
});

it('does not let the assignee change the status through the full update endpoint', function () {
    $this->actingAs($this->assignee)->patchJson($this->taskUrl, ['status' => 'done'])
        ->assertForbidden()
        ->assertExactJson(['success' => false, 'message' => 'This action is unauthorized.', 'errors' => null]);

    expect($this->task->fresh()->status)->toBe(TaskStatus::TODO);
});

it('removes access from a user who is no longer assigned', function () {
    $this->actingAs($this->owner)->patchJson($this->taskUrl, ['assigned_to' => null])->assertOk()->assertJsonPath('data.assignee', null);

    $this->actingAs($this->assignee)->getJson($this->taskUrl)->assertForbidden();
});

it('returns 404 when the task belongs to another project of the same owner', function (string $method) {
    $otherProject = Project::factory()->for($this->owner, 'owner')->create();

    $this->actingAs($this->owner)->json($method, "/api/v1/projects/{$otherProject->id}/tasks/{$this->task->id}")
        ->assertNotFound()
        ->assertJsonPath('message', 'Task not found.');

    $this->assertNotSoftDeleted($this->task);
})->with(['GET', 'PUT', 'PATCH', 'DELETE']);

it('creates a task with tags in the project from the URL', function () {
    $tags = Tag::factory()->count(2)->create();

    $response = $this->actingAs($this->owner)->postJson($this->tasksUrl, [
        'title' => 'Write docs',
        'project_id' => Project::factory()->create()->id,
        'assigned_to' => $this->assignee->id,
        'priority' => 'high',
        'due_date' => '2027-01-31',
        'tags' => $tags->modelKeys(),
    ])
        ->assertCreated()
        ->assertJsonPath('message', 'Task created successfully.')
        ->assertJsonPath('data.project.id', $this->project->id)
        ->assertJsonPath('data.assignee.id', $this->assignee->id)
        ->assertJsonPath('data.status', 'todo')
        ->assertJsonPath('data.due_date', '2027-01-31')
        ->assertJsonCount(2, 'data.tags');

    $this->assertDatabaseHas('tasks', ['id' => $response->json('data.id'), 'project_id' => $this->project->id]);
});

it('returns 422 for invalid task data', function () {
    $this->actingAs($this->owner)->postJson($this->tasksUrl, [
        'assigned_to' => 999999,
        'status' => 'archived',
        'priority' => 'urgent',
        'due_date' => 'someday',
        'tags' => [999999],
    ])
        ->assertUnprocessable()
        ->assertOnlyJsonValidationErrors(['title', 'assigned_to', 'status', 'priority', 'due_date', 'tags.0']);
});

it('returns 422 for a missing or unknown status', function (array $payload) {
    $this->actingAs($this->assignee)->patchJson($this->statusUrl, $payload)
        ->assertUnprocessable()
        ->assertOnlyJsonValidationErrors(['status']);
})->with(['missing' => [[]], 'unknown' => [['status' => 'archived']]]);

it('replaces the tags and keeps fields that are not sent', function () {
    $this->task->tags()->attach(Tag::factory()->create());
    $newTag = Tag::factory()->create();

    $this->actingAs($this->owner)->patchJson($this->taskUrl, ['tags' => [$newTag->id]])
        ->assertOk()
        ->assertJsonPath('data.title', 'Fix login')
        ->assertJsonCount(1, 'data.tags')
        ->assertJsonPath('data.tags.0.id', $newTag->id);
});

it('soft deletes a task', function () {
    $this->actingAs($this->owner)->deleteJson($this->taskUrl)
        ->assertOk()
        ->assertExactJson(['success' => true, 'message' => 'Task deleted successfully.', 'data' => null]);

    $this->assertSoftDeleted($this->task);
    $this->getJson($this->taskUrl)->assertNotFound();
});

it('filters project tasks by status, priority and title together', function () {
    $matching = ['title' => 'Fix logout', 'status' => TaskStatus::DONE, 'priority' => TaskPriority::HIGH];
    $task = Task::factory()->for($this->project)->create($matching);
    Task::factory()->for($this->project)->createMany([
        [...$matching, 'title' => 'Other'],
        [...$matching, 'status' => TaskStatus::TODO],
        [...$matching, 'priority' => TaskPriority::LOW],
    ]);

    $this->actingAs($this->owner)->getJson("{$this->tasksUrl}?status=done&priority=high&search=fix")
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $task->id);
});

it('lists my tasks across all projects, filtered and 10 per page', function () {
    Task::factory()->count(10)->for($this->assignee, 'assignee')->create(['status' => TaskStatus::DONE]);
    Task::factory()->for($this->otherUser, 'assignee')->create();

    $this->actingAs($this->assignee)->getJson('/api/v1/my-tasks')
        ->assertOk()
        ->assertJsonCount(10, 'data')
        ->assertJsonPath('meta.total', 11)
        ->assertJsonStructure(['data' => ['*' => ['project' => ['id', 'name'], 'assignee' => ['id'], 'tags']]]);

    $this->getJson('/api/v1/my-tasks?status=todo')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $this->task->id);
});

it('combines status, priority and title search with paging in my tasks', function () {
    $matching = ['title' => 'Fix logout', 'status' => TaskStatus::DONE, 'priority' => TaskPriority::HIGH];
    $tasks = Task::factory()->count(11)->for($this->assignee, 'assignee')->create($matching);
    Task::factory()->for($this->assignee, 'assignee')->createMany([
        [...$matching, 'title' => 'Other'],
        [...$matching, 'status' => TaskStatus::TODO],
        [...$matching, 'priority' => TaskPriority::LOW],
    ]);

    $this->actingAs($this->assignee)->getJson('/api/v1/my-tasks?status=done&priority=high&search=logout&page=2')
        ->assertOk()
        ->assertJsonPath('meta', ['current_page' => 2, 'last_page' => 2, 'per_page' => 10, 'total' => 11])
        ->assertJsonPath('data.*.id', [$tasks->first()->id]);
});

it('loads a page of my tasks in five queries however many projects and tags there are', function () {
    Task::factory()->count(8)->for($this->assignee, 'assignee')->hasAttached(Tag::factory()->count(2))->create();
    $this->expectsDatabaseQueryCount(5);

    $this->actingAs($this->assignee)->getJson('/api/v1/my-tasks')->assertOk()->assertJsonCount(9, 'data');
});

it('returns 422 for unknown filter values', function () {
    $this->actingAs($this->assignee)->getJson('/api/v1/my-tasks?status=archived&priority=urgent')
        ->assertUnprocessable()
        ->assertOnlyJsonValidationErrors(['status', 'priority']);
});

it('returns 401 to guests', function () {
    $this->getJson('/api/v1/my-tasks')->assertUnauthorized();
    $this->getJson($this->taskUrl)->assertUnauthorized();
    $this->patchJson($this->statusUrl, ['status' => 'done'])->assertUnauthorized();
});
