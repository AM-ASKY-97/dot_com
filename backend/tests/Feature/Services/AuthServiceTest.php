<?php

use App\Exceptions\InvalidCredentialsException;
use App\Models\User;
use App\Services\AuthService;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->service = app(AuthService::class);
});

it('registers a user with a hashed password and logs them in', function () {
    $user = $this->service->register(['name' => 'Sara', 'email' => 'sara@example.com', 'password' => 'password']);

    $this->assertAuthenticatedAs($user, 'web');
    expect(Hash::check('password', $user->fresh()->password))->toBeTrue();
});

it('logs in with the correct password', function () {
    $user = User::factory()->create(['password' => 'password']);

    $this->service->login($user->email, 'password');

    $this->assertAuthenticatedAs($user, 'web');
});

it('rejects a wrong password and an unknown email with the same error', function (string $email, string $password) {
    User::factory()->create(['email' => 'sara@example.com', 'password' => 'password']);

    expect(fn () => $this->service->login($email, $password))
        ->toThrow(InvalidCredentialsException::class, 'These credentials do not match our records.');

    $this->assertGuest('web');
})->with([
    'wrong password' => ['sara@example.com', 'wrong-password'],
    'unknown email' => ['nobody@example.com', 'password'],
]);

it('logs out', function () {
    $this->actingAs(User::factory()->create());

    $this->service->logout();

    $this->assertGuest('web');
});

it('throws when asked for the authenticated user of a guest', function () {
    expect(fn () => $this->service->getAuthenticatedUser())->toThrow(AuthenticationException::class);
});
