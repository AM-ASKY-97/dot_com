<?php

use App\Models\Tag;
use App\Models\Task;
use App\Repositories\Contracts\TagRepositoryInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->tags = app(TagRepositoryInterface::class);
});

it('lists tags by name', function () {
    Tag::factory()->createMany([['name' => 'Testing'], ['name' => 'Bug']]);

    expect($this->tags->getAll()->pluck('name')->all())->toBe(['Bug', 'Testing']);
});

it('creates, updates and deletes a tag', function () {
    $tag = $this->tags->create(['name' => 'Bug']);
    expect($this->tags->findById($tag->id)->name)->toBe('Bug');

    $this->tags->update($tag, ['name' => 'Defect']);
    expect($this->tags->findById($tag->id)->name)->toBe('Defect');

    $this->tags->delete($tag);
    expect($this->tags->findById($tag->id))->toBeNull();
});

it('detaches a tag from all its tasks, including soft deleted ones, and keeps other tags', function () {
    [$tag, $otherTag] = Tag::factory()->count(2)->create();
    $task = Task::factory()->hasAttached([$tag, $otherTag])->create();
    Task::factory()->trashed()->hasAttached($tag)->create();

    expect($this->tags->detachTasks($tag))->toBe(2);

    $this->assertModelExists($tag);
    $this->assertDatabaseCount('tag_task', 1);
    expect($task->tags->modelKeys())->toBe([$otherTag->id]);
});
