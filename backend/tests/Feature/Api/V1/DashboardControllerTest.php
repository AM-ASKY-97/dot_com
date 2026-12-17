<?php

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('returns the statistics of the logged in user', function () {
    $user = User::factory()->create();
    Project::factory()->count(2)->for($user, 'owner')->create();
    Task::factory()->for($user, 'assignee')->createMany([
        ['status' => TaskStatus::TODO],
        ['status' => TaskStatus::IN_PROGRESS],
        ['status' => TaskStatus::DONE],
    ]);
    Task::factory()->for(User::factory(), 'assignee')->create();

    $this->actingAs($user)->getJson('/api/v1/dashboard')
        ->assertOk()
        ->assertExactJson([
            'success' => true,
            'message' => 'Dashboard statistics retrieved successfully.',
            'data' => ['my_projects' => 2, 'assigned_tasks' => 3, 'my_open_tasks' => 2],
        ]);
});

it('uses three count queries however many records there are', function () {
    $user = User::factory()->create();
    Task::factory()->count(10)->for($user, 'assignee')->create();
    $this->expectsDatabaseQueryCount(3);

    $this->actingAs($user)->getJson('/api/v1/dashboard')->assertOk();
});

it('returns 401 to guests', function () {
    $this->getJson('/api/v1/dashboard')->assertUnauthorized();
});
