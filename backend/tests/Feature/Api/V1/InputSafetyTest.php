<?php

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->user = User::factory()->create();
    $this->project = Project::factory()->for($this->user, 'owner')->create();
    $this->task = Task::factory()->for($this->project)->create();
});

it('returns 422 for a description that does not fit the column', function (string $character) {
    $payload = ['name' => 'Website', 'title' => 'Write docs', 'description' => str_repeat($character, 10001)];

    $this->actingAs($this->user);

    $this->postJson('/api/v1/projects', $payload)->assertOnlyJsonValidationErrors(['description']);
    $this->postJson("/api/v1/projects/{$this->project->id}/tasks", $payload)->assertOnlyJsonValidationErrors(['description']);
})->with(['one byte' => 'a', 'four bytes' => '😀']);

it('stores the longest allowed description', function () {
    $this->actingAs($this->user)
        ->postJson('/api/v1/projects', ['name' => 'Website', 'description' => str_repeat('😀', 10000)])
        ->assertCreated();
});

it('returns 422 for a date the database would change', function (string $date) {
    $this->actingAs($this->user);

    $this->postJson('/api/v1/projects', ['name' => 'Website', 'deadline' => $date])->assertOnlyJsonValidationErrors(['deadline']);
    $this->postJson("/api/v1/projects/{$this->project->id}/tasks", ['title' => 'Write docs', 'due_date' => $date])
        ->assertOnlyJsonValidationErrors(['due_date']);
})->with(['five digit year' => '10000-01-01', 'day that does not exist' => '2027-02-30', 'other format' => '31/01/2027']);

it('returns 422 for a page that is not a sensible number', function (string $uri, string $page) {
    $this->actingAs($this->user)->getJson("{$uri}?page={$page}")->assertOnlyJsonValidationErrors(['page']);
})->with(['/api/v1/projects', '/api/v1/my-tasks'])->with(['0', 'abc', '9223372036854775807']);

it('returns 422 for a password that bcrypt cannot hash in full', function (string $password) {
    $this->postJson('/api/v1/register', [
        'name' => 'Sara',
        'email' => 'sara@example.com',
        'password' => $password,
        'password_confirmation' => $password,
    ])->assertOnlyJsonValidationErrors(['password']);
})->with(['null character' => "pass\0word1", 'longer than 72 bytes' => str_repeat('é', 37)]);

it('returns 404 when an ID in the URL is not a number', function () {
    $this->actingAs($this->user);

    $this->getJson("/api/v1/projects/{$this->project->id}abc")->assertNotFound();
    $this->getJson("/api/v1/projects/{$this->project->id}/tasks/{$this->task->id}abc")->assertNotFound();
    $this->getJson('/api/v1/tags/abc')->assertNotFound();
});

it('ignores protected attributes submitted at registration', function () {
    $this->postJson('/api/v1/register', [
        'id' => 5000,
        'name' => 'Sara',
        'email' => 'sara@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'email_verified_at' => '2026-01-01',
        'remember_token' => 'hacked',
    ])->assertCreated();

    $user = User::firstWhere('email', 'sara@example.com');
    expect($user)
        ->id->not->toBe(5000)
        ->email_verified_at->toBeNull()
        ->remember_token->toBeNull();
});

it('rejects guests on every route except register and login', function () {
    $routes = collect(Route::getRoutes())
        ->filter(fn ($route) => str_starts_with($route->uri(), 'api/'))
        ->reject(fn ($route) => in_array($route->uri(), ['api/v1/register', 'api/v1/login'], true));

    expect($routes)->not->toBeEmpty();
    foreach ($routes as $route) {
        $uri = strtr($route->uri(), ['{project}' => $this->project->id, '{task}' => $this->task->id, '{tag}' => 1]);

        $this->json($route->methods()[0], $uri)
            ->assertUnauthorized()
            ->assertExactJson(['success' => false, 'message' => 'Unauthenticated.', 'errors' => null]);
    }
});
