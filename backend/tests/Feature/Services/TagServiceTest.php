<?php

use App\Models\Tag;
use App\Models\Task;
use App\Services\TagService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->service = app(TagService::class);
});

it('creates, renames and lists tags', function () {
    $tag = $this->service->createTag(['name' => 'Bug']);
    $this->service->updateTag($tag, ['name' => 'Defect']);

    expect($this->service->getTags()->pluck('name')->all())->toBe(['Defect']);
});

it('deletes a tag with its links and keeps the task', function () {
    $task = Task::factory()->hasAttached(Tag::factory())->create();

    $this->service->deleteTag($task->tags->first());

    $this->assertDatabaseEmpty('tags');
    $this->assertDatabaseEmpty('tag_task');
    $this->assertModelExists($task);
});

it('keeps the links when deleting the tag fails', function () {
    $task = Task::factory()->hasAttached(Tag::factory())->create();
    Tag::deleting(fn () => throw new RuntimeException('Delete failed.'));

    expect(fn () => $this->service->deleteTag($task->tags->first()))->toThrow(RuntimeException::class);

    $this->assertDatabaseCount('tag_task', 1);
});
