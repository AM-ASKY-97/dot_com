<?php

use App\Exceptions\InvalidCredentialsException;
use App\Models\User;
use App\Services\AuthService;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->service = app(AuthService::class);
});

it('registers a user with a hashed password and returns their token', function () {
    $result = $this->service->register(['name' => 'Sara', 'email' => 'sara@example.com', 'password' => 'password']);

    expect(Hash::check('password', $result['user']->fresh()->password))->toBeTrue()
        ->and(PersonalAccessToken::findToken($result['token'])->tokenable->is($result['user']))->toBeTrue();
});

it('does not keep the user when issuing the token fails', function () {
    PersonalAccessToken::creating(fn () => throw new RuntimeException('Token failed.'));

    expect(fn () => $this->service->register(['name' => 'Sara', 'email' => 'sara@example.com', 'password' => 'password']))
        ->toThrow(RuntimeException::class);

    $this->assertDatabaseEmpty('users');
});

it('logs in with the correct password', function () {
    $user = User::factory()->create(['password' => 'password']);

    $result = $this->service->login($user->email, 'password');

    expect(PersonalAccessToken::findToken($result['token'])->tokenable->is($user))->toBeTrue();
});

it('rejects a wrong password and an unknown email with the same error', function (string $email, string $password) {
    User::factory()->create(['email' => 'sara@example.com', 'password' => 'password']);

    expect(fn () => $this->service->login($email, $password))
        ->toThrow(InvalidCredentialsException::class, 'These credentials do not match our records.');

    $this->assertDatabaseEmpty('personal_access_tokens');
})->with([
    'wrong password' => ['sara@example.com', 'wrong-password'],
    'unknown email' => ['nobody@example.com', 'password'],
]);

it('throws when asked for the authenticated user of a guest', function () {
    expect(fn () => $this->service->getAuthenticatedUser())->toThrow(AuthenticationException::class);
});
