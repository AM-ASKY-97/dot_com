<?php

use App\Models\User;
use App\Services\AuthService;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\PersonalAccessToken;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->service = app(AuthService::class);
});

it('registers a user and returns a working token', function () {
    $result = $this->service->register(['name' => 'Sara', 'email' => 'sara@example.com', 'password' => 'password']);

    $this->assertModelExists($result['user']);
    expect(PersonalAccessToken::findToken($result['token'])->tokenable->is($result['user']))->toBeTrue();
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

    expect($result['user']->is($user))->toBeTrue()
        ->and(PersonalAccessToken::findToken($result['token'])->tokenable->is($user))->toBeTrue();
});

it('rejects a wrong password and an unknown email with the same error', function (string $email, string $password) {
    User::factory()->create(['email' => 'sara@example.com', 'password' => 'password']);

    expect(fn () => $this->service->login($email, $password))
        ->toThrow(AuthenticationException::class, 'These credentials do not match our records.');

    $this->assertDatabaseEmpty('personal_access_tokens');
})->with([
    'wrong password' => ['sara@example.com', 'wrong-password'],
    'unknown email' => ['nobody@example.com', 'password'],
]);

it('revokes only the current token on logout', function () {
    $user = User::factory()->create();
    $current = $user->createToken('laptop')->accessToken;
    $other = $user->createToken('phone')->accessToken;

    $this->service->logout($user->withAccessToken($current));

    $this->assertModelMissing($current);
    $this->assertModelExists($other);
});

it('returns the authenticated user and throws when the account is gone', function () {
    $user = User::factory()->create();

    expect($this->service->getAuthenticatedUser($user->id)->is($user))->toBeTrue()
        ->and(fn () => $this->service->getAuthenticatedUser($user->id + 1))->toThrow(ModelNotFoundException::class);
});
