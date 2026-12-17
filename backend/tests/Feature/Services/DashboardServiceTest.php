<?php

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Services\DashboardService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('counts only the records of the user and leaves done tasks out of open tasks', function () {
    $user = User::factory()->create();
    Project::factory()->count(2)->for($user, 'owner')->create();
    Task::factory()->for($user, 'assignee')->createMany([
        ['status' => TaskStatus::TODO],
        ['status' => TaskStatus::IN_PROGRESS],
        ['status' => TaskStatus::DONE],
    ]);
    Task::factory()->for($user, 'assignee')->trashed()->create(['status' => TaskStatus::TODO]);
    Task::factory()->for(User::factory(), 'assignee')->create(['status' => TaskStatus::TODO]);

    expect(app(DashboardService::class)->getDashboardStatistics($user))->toBe([
        'my_projects' => 2,
        'assigned_tasks' => 3,
        'my_open_tasks' => 2,
    ]);
});

it('returns zeros for a new user', function () {
    expect(app(DashboardService::class)->getDashboardStatistics(User::factory()->create()))->toBe([
        'my_projects' => 0,
        'assigned_tasks' => 0,
        'my_open_tasks' => 0,
    ]);
});
