<?php

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->users = app(UserRepositoryInterface::class);
});

it('finds a user by id or email and returns null when there is none', function () {
    $user = User::factory()->create(['email' => 'sara@example.com']);

    expect($this->users->findById($user->id)->is($user))->toBeTrue()
        ->and($this->users->findByEmail('sara@example.com')->is($user))->toBeTrue()
        ->and($this->users->findById($user->id + 1))->toBeNull()
        ->and($this->users->findByEmail('nobody@example.com'))->toBeNull();
});

it('lists users by name', function () {
    User::factory()->createMany([['name' => 'Zaid'], ['name' => 'Aisha']]);

    expect($this->users->getAll()->pluck('name')->all())->toBe(['Aisha', 'Zaid']);
});

it('creates a user with a hashed password', function () {
    $user = $this->users->create(['name' => 'Sara', 'email' => 'sara@example.com', 'password' => 'password']);

    $this->assertModelExists($user);
    expect(Hash::check('password', $user->fresh()->password))->toBeTrue();
});

it('updates only the given attributes', function () {
    $user = User::factory()->create(['name' => 'Sara', 'phone' => '0501234567']);

    $this->users->update($user, ['phone' => '0559876543']);

    $this->assertDatabaseHas('users', ['id' => $user->id, 'name' => 'Sara', 'phone' => '0559876543']);
});
