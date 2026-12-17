<?php

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

it('creates the expected records without duplicating them on a second run', function () {
    $this->seed();
    $this->seed();

    $this->assertDatabaseCount('users', 3);
    $this->assertDatabaseCount('projects', 5);
    $this->assertDatabaseCount('tasks', 30);
    $this->assertDatabaseCount('tags', 6);
    expect(User::doesntHave('projects')->count())->toBe(0)
        ->and(Project::doesntHave('tasks')->count())->toBe(0)
        ->and(Task::doesntHave('tags')->count())->toBe(0);
});

it('creates the documented test account', function () {
    $this->seed();

    $user = User::firstWhere('email', 'test@example.com');

    expect(Hash::check('password', $user->password))->toBeTrue();
});
