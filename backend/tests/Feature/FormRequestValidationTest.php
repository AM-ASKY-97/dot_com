<?php

use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Requests\Tag\StoreTagRequest;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Requests\Task\UpdateTaskStatusRequest;
use App\Models\Project;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Validator;

uses(RefreshDatabase::class);

/**
 * @param  class-string  $request
 * @param  array<string, mixed>  $data
 * @return list<string> The fields that failed.
 */
function failedFields(string $request, array $data): array
{
    return Validator::make($data, (new $request)->rules())->errors()->keys();
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function registration(array $overrides = []): array
{
    return [
        'name' => 'Sara Ali',
        'email' => 'sara@example.com',
        'phone' => '0501234567',
        'password' => 'password',
        'password_confirmation' => 'password',
        ...$overrides,
    ];
}

it('accepts a valid registration, with or without a phone', function () {
    expect(failedFields(RegisterRequest::class, registration()))->toBe([])
        ->and(failedFields(RegisterRequest::class, registration(['phone' => null])))->toBe([]);
});

it('rejects an invalid registration field', function (string $field, mixed $value) {
    expect(failedFields(RegisterRequest::class, registration([$field => $value])))->toBe([$field]);
})->with([
    'missing name' => ['name', null],
    'long name' => ['name', str_repeat('a', 101)],
    'malformed email' => ['email', 'sara'],
    'international phone' => ['phone', '+971501234567'],
    'short phone' => ['phone', '050123456'],
    'phone without 05 prefix' => ['phone', '0401234567'],
    'short password' => ['password', 'short'],
    'unconfirmed password' => ['password', 'different-password'],
]);

it('rejects an email that is already registered', function () {
    User::factory()->create(['email' => 'sara@example.com']);

    expect(failedFields(RegisterRequest::class, registration()))->toBe(['email']);
});

it('validates a new project', function () {
    expect(failedFields(StoreProjectRequest::class, ['name' => 'Website']))->toBe([])
        ->and(failedFields(StoreProjectRequest::class, []))->toBe(['name'])
        ->and(failedFields(StoreProjectRequest::class, ['name' => str_repeat('a', 151), 'deadline' => 'someday']))
        ->toBe(['name', 'deadline']);
});

it('accepts a new task with only a project and a title', function () {
    $data = ['project_id' => Project::factory()->create()->id, 'title' => 'Write docs'];

    expect(failedFields(StoreTaskRequest::class, $data))->toBe([]);
});

it('accepts a new task with every field', function () {
    $project = Project::factory()->create();

    expect(failedFields(StoreTaskRequest::class, [
        'project_id' => $project->id,
        'title' => 'Write docs',
        'description' => null,
        'assigned_to' => $project->user_id,
        'status' => 'in_progress',
        'priority' => 'high',
        'due_date' => '2027-01-31',
        'tags' => Tag::factory()->count(2)->create()->modelKeys(),
    ]))->toBe([]);
});

it('rejects unknown records and enum values on a new task', function () {
    expect(failedFields(StoreTaskRequest::class, [
        'project_id' => 999,
        'assigned_to' => 999,
        'status' => 'archived',
        'priority' => 'urgent',
        'due_date' => 'someday',
        'tags' => [999],
    ]))->toBe(['project_id', 'title', 'assigned_to', 'status', 'priority', 'due_date', 'tags.0']);
});

it('rejects a null status, because the column is not nullable', function () {
    $data = ['project_id' => Project::factory()->create()->id, 'title' => 'Write docs', 'status' => null];

    expect(failedFields(StoreTaskRequest::class, $data))->toBe(['status']);
});

it('allows partial updates but still validates the fields that are sent', function () {
    expect(failedFields(UpdateProjectRequest::class, []))->toBe([])
        ->and(failedFields(UpdateProjectRequest::class, ['name' => '']))->toBe(['name'])
        ->and(failedFields(UpdateTaskRequest::class, []))->toBe([])
        ->and(failedFields(UpdateTaskRequest::class, ['title' => '', 'tags' => [999]]))->toBe(['title', 'tags.0']);
});

it('requires a known status when changing a task status', function () {
    expect(failedFields(UpdateTaskStatusRequest::class, ['status' => 'done']))->toBe([])
        ->and(failedFields(UpdateTaskStatusRequest::class, []))->toBe(['status'])
        ->and(failedFields(UpdateTaskStatusRequest::class, ['status' => 'archived']))->toBe(['status']);
});

it('requires a unique tag name', function () {
    Tag::factory()->create(['name' => 'Bug']);

    expect(failedFields(StoreTagRequest::class, ['name' => 'Feature']))->toBe([])
        ->and(failedFields(StoreTagRequest::class, ['name' => 'Bug']))->toBe(['name']);
});
