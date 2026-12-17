<?php

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->travelTo('2027-01-15 12:00:00');
    $this->owner = User::factory()->create();
});

it('lists only the projects of the logged in user, 10 per page with task counts', function () {
    Project::factory()->count(10)->for($this->owner, 'owner')->create();
    $newest = Project::factory()->for($this->owner, 'owner')->create();
    Task::factory()->for($newest)->createMany([['status' => TaskStatus::DONE], ['status' => TaskStatus::TODO]]);
    Project::factory()->create();

    $this->actingAs($this->owner)->getJson('/api/v1/projects')
        ->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('message', 'Projects retrieved successfully.')
        ->assertJsonCount(10, 'data')
        ->assertJsonPath('data.0.id', $newest->id)
        ->assertJsonPath('data.0.tasks_count', 2)
        ->assertJsonPath('data.0.completed_tasks_count', 1)
        ->assertJsonPath('meta', ['current_page' => 1, 'last_page' => 2, 'per_page' => 10, 'total' => 11]);

    $this->getJson('/api/v1/projects?page=2')->assertOk()->assertJsonCount(1, 'data');
});

it('creates a project owned by the logged in user, even when another owner is submitted', function () {
    $this->actingAs($this->owner)->postJson('/api/v1/projects', [
        'name' => 'Website',
        'deadline' => '2027-01-15',
        'user_id' => User::factory()->create()->id,
    ])
        ->assertCreated()
        ->assertJsonPath('message', 'Project created successfully.')
        ->assertJsonPath('data.user_id', $this->owner->id)
        ->assertJsonPath('data.deadline', '2027-01-15')
        ->assertJsonPath('data.description', null);

    $this->assertDatabaseHas('projects', ['name' => 'Website', 'user_id' => $this->owner->id]);
});

it('returns 422 for invalid project data', function (array $payload, string $field, string $message) {
    $this->actingAs($this->owner)->postJson('/api/v1/projects', $payload)
        ->assertUnprocessable()
        ->assertOnlyJsonValidationErrors([$field => $message]);

    $this->assertDatabaseEmpty('projects');
})->with([
    'missing name' => [[], 'name', 'The name field is required.'],
    'long name' => [['name' => str_repeat('a', 151)], 'name', 'must not be greater than 150 characters'],
    'deadline yesterday' => [['name' => 'Website', 'deadline' => '2027-01-14'], 'deadline', 'must be a date after or equal to today'],
]);

it('shows a project with its owner, tasks and counts', function () {
    $project = Project::factory()->for($this->owner, 'owner')->create();
    $task = Task::factory()->for($project)->for(User::factory(), 'assignee')->hasAttached(Tag::factory())->create();

    $this->actingAs($this->owner)->getJson("/api/v1/projects/{$project->id}")
        ->assertOk()
        ->assertJsonPath('data.owner.id', $this->owner->id)
        ->assertJsonPath('data.tasks.0.id', $task->id)
        ->assertJsonPath('data.tasks.0.assignee.id', $task->assigned_to)
        ->assertJsonCount(1, 'data.tasks.0.tags')
        ->assertJsonPath('data.tasks_count', 1);
});

it('filters the tasks of a project by status without changing the counts', function () {
    $project = Project::factory()->for($this->owner, 'owner')->create();
    [$done] = Task::factory()->for($project)->createMany([['status' => TaskStatus::DONE], ['status' => TaskStatus::TODO]]);

    $this->actingAs($this->owner)->getJson("/api/v1/projects/{$project->id}?status=done")
        ->assertOk()
        ->assertJsonCount(1, 'data.tasks')
        ->assertJsonPath('data.tasks.0.id', $done->id)
        ->assertJsonPath('data.tasks_count', 2)
        ->assertJsonPath('data.completed_tasks_count', 1);

    $this->getJson("/api/v1/projects/{$project->id}?status=archived")->assertUnprocessable()->assertOnlyJsonValidationErrors(['status']);
});

it('updates only the fields that are sent', function (string $method) {
    $project = Project::factory()->for($this->owner, 'owner')->create(['name' => 'Old', 'description' => 'Keep me']);

    $this->actingAs($this->owner)->json($method, "/api/v1/projects/{$project->id}", [
        'name' => 'New',
        'user_id' => User::factory()->create()->id,
    ])
        ->assertOk()
        ->assertJsonPath('message', 'Project updated successfully.')
        ->assertJsonPath('data.name', 'New');

    $this->assertDatabaseHas('projects', [
        'id' => $project->id,
        'name' => 'New',
        'description' => 'Keep me',
        'user_id' => $this->owner->id,
    ]);
})->with(['PUT', 'PATCH']);

it('returns 422 when updating with invalid data', function () {
    $project = Project::factory()->for($this->owner, 'owner')->create();

    $this->actingAs($this->owner)->patchJson("/api/v1/projects/{$project->id}", ['name' => '', 'deadline' => '2027-01-14'])
        ->assertUnprocessable()
        ->assertOnlyJsonValidationErrors(['name', 'deadline']);
});

it('deletes a project and its tasks', function () {
    $project = Project::factory()->for($this->owner, 'owner')->has(Task::factory())->create();

    $this->actingAs($this->owner)->deleteJson("/api/v1/projects/{$project->id}")
        ->assertOk()
        ->assertExactJson(['success' => true, 'message' => 'Project deleted successfully.', 'data' => null]);

    $this->assertModelMissing($project);
    $this->assertDatabaseEmpty('tasks');
});

it('returns 403 to a user who does not own the project', function (string $method, array $payload) {
    $project = Project::factory()->for($this->owner, 'owner')->create(['name' => 'Private']);

    $this->actingAs(User::factory()->create())->json($method, "/api/v1/projects/{$project->id}", $payload)
        ->assertForbidden()
        ->assertExactJson(['success' => false, 'message' => 'This action is unauthorized.', 'errors' => null]);

    $this->assertDatabaseHas('projects', ['id' => $project->id, 'name' => 'Private']);
})->with([
    'view' => ['GET', []],
    'replace' => ['PUT', ['name' => 'Hacked']],
    'update' => ['PATCH', ['name' => 'Hacked']],
    'update with invalid data' => ['PATCH', ['name' => '']],
    'delete' => ['DELETE', []],
]);

it('returns 403 to a user who is only assigned to a task in the project', function () {
    $task = Task::factory()->for(User::factory(), 'assignee')->create();

    $this->actingAs($task->assignee)->getJson("/api/v1/projects/{$task->project_id}")->assertForbidden();
});

it('returns 401 to guests', function (string $method, string $uri) {
    Project::factory()->create(['id' => 1]);

    $this->json($method, $uri)->assertUnauthorized();
})->with([
    ['GET', '/api/v1/projects'],
    ['POST', '/api/v1/projects'],
    ['GET', '/api/v1/projects/1'],
    ['PUT', '/api/v1/projects/1'],
    ['DELETE', '/api/v1/projects/1'],
]);

it('returns 404 for a project that does not exist', function () {
    $this->actingAs($this->owner)->getJson('/api/v1/projects/999')
        ->assertNotFound()
        ->assertJsonPath('message', 'Project not found.');
});
