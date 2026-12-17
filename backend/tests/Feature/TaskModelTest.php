<?php

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

it('stores enum values and returns enum cases', function () {
    $task = Task::factory()->create([
        'status' => TaskStatus::IN_PROGRESS,
        'priority' => TaskPriority::HIGH,
    ]);

    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'status' => 'in_progress', 'priority' => 'high']);
    expect($task->fresh())
        ->status->toBe(TaskStatus::IN_PROGRESS)
        ->priority->toBe(TaskPriority::HIGH);
});

it('throws when given an unknown status', function () {
    expect(fn () => new Task(['status' => 'archived']))->toThrow(ValueError::class);
});

it('defaults to todo and medium in both the model and the database', function () {
    $projectId = Project::factory()->create()->id;

    $taskId = DB::table('tasks')->insertGetId(['project_id' => $projectId, 'title' => 'Raw insert']);

    foreach ([new Task, Task::find($taskId)] as $task) {
        expect($task)
            ->status->toBe(TaskStatus::TODO)
            ->priority->toBe(TaskPriority::MEDIUM);
    }
});

it('casts date columns to date objects', function () {
    $project = Project::factory()->create(['deadline' => '2027-03-01']);
    $task = Task::factory()->for($project)->create(['due_date' => '2027-02-01']);

    expect($project->fresh()->deadline->toDateString())->toBe('2027-03-01')
        ->and($task->fresh()->due_date->toDateString())->toBe('2027-02-01');
});
