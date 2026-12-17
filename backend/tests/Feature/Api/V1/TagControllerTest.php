<?php

use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

it('lists all tags by name', function () {
    Tag::factory()->createMany([['name' => 'Testing'], ['name' => 'Bug']]);

    $this->getJson('/api/v1/tags')
        ->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('message', 'Tags retrieved successfully.')
        ->assertJsonPath('data.*.name', ['Bug', 'Testing']);
});

it('creates a tag', function () {
    $response = $this->postJson('/api/v1/tags', ['name' => 'Bug']);

    $tag = Tag::sole();
    $response->assertCreated()->assertExactJson([
        'success' => true,
        'message' => 'Tag created successfully.',
        'data' => ['id' => $tag->id, 'name' => 'Bug'],
    ]);
});

it('shows a tag', function () {
    $tag = Tag::factory()->create();

    $this->getJson("/api/v1/tags/{$tag->id}")
        ->assertOk()
        ->assertJsonPath('data', ['id' => $tag->id, 'name' => $tag->name]);
});

it('updates a tag', function (string $method) {
    $tag = Tag::factory()->create(['name' => 'Bug']);

    $this->json($method, "/api/v1/tags/{$tag->id}", ['name' => 'Defect'])
        ->assertOk()
        ->assertJsonPath('message', 'Tag updated successfully.')
        ->assertJsonPath('data.name', 'Defect');

    $this->assertDatabaseHas('tags', ['id' => $tag->id, 'name' => 'Defect']);
})->with(['PUT', 'PATCH']);

it('allows saving a tag with its own name', function () {
    $tag = Tag::factory()->create(['name' => 'Bug']);

    $this->putJson("/api/v1/tags/{$tag->id}", ['name' => 'Bug'])->assertOk();
});

it('returns 422 for an invalid name', function (array $payload, string $message) {
    Tag::factory()->create(['name' => 'Bug']);
    $tag = Tag::factory()->create(['name' => 'Feature']);

    $this->postJson('/api/v1/tags', $payload)->assertUnprocessable()->assertOnlyJsonValidationErrors(['name' => $message]);
    $this->putJson("/api/v1/tags/{$tag->id}", $payload)->assertUnprocessable()->assertOnlyJsonValidationErrors(['name' => $message]);

    $this->assertDatabaseCount('tags', 2);
    $this->assertDatabaseHas('tags', ['id' => $tag->id, 'name' => 'Feature']);
})->with([
    'missing' => [[], 'The name field is required.'],
    'too long' => [['name' => str_repeat('a', 101)], 'must not be greater than 100 characters'],
    'duplicate' => [['name' => 'Bug'], 'The name has already been taken.'],
    'duplicate in another case' => [['name' => 'bug'], 'The name has already been taken.'],
]);

it('deletes a tag that has no tasks', function () {
    $tag = Tag::factory()->create();

    $this->deleteJson("/api/v1/tags/{$tag->id}")
        ->assertOk()
        ->assertExactJson(['success' => true, 'message' => 'Tag deleted successfully.', 'data' => null]);

    $this->assertModelMissing($tag);
});

it('deletes a tag attached to several tasks and keeps the tasks and their other tags', function () {
    [$tag, $otherTag] = Tag::factory()->count(2)->create();
    $tasks = Task::factory()->count(3)->hasAttached([$tag, $otherTag])->create();

    $this->deleteJson("/api/v1/tags/{$tag->id}")->assertOk();

    $this->assertModelMissing($tag);
    $this->assertDatabaseMissing('tag_task', ['tag_id' => $tag->id]);
    $this->assertDatabaseCount('tasks', 3);
    foreach ($tasks as $task) {
        expect($task->tags->modelKeys())->toBe([$otherTag->id]);
    }
});

it('returns 404 for a tag that does not exist', function () {
    $this->getJson('/api/v1/tags/999')->assertNotFound()->assertJsonPath('message', 'Tag not found.');
});

it('returns 401 to guests', function (string $method, string $uri) {
    auth()->forgetGuards();

    $this->json($method, $uri)->assertUnauthorized();
})->with([['GET', '/api/v1/tags'], ['POST', '/api/v1/tags'], ['DELETE', '/api/v1/tags/1']]);
