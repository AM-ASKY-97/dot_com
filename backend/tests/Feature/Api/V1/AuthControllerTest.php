<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;

uses(RefreshDatabase::class);

it('registers a user and returns 201 with a working token', function () {
    $response = $this->postJson('/api/v1/register', [
        'name' => 'Sara Ali',
        'email' => 'sara@example.com',
        'phone' => '0501234567',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::firstWhere('email', 'sara@example.com');
    $response->assertCreated()->assertExactJson([
        'success' => true,
        'message' => 'Registered successfully.',
        'data' => [
            'user' => [
                'id' => $user->id,
                'name' => 'Sara Ali',
                'email' => 'sara@example.com',
                'phone' => '0501234567',
                'created_at' => $user->created_at->toJSON(),
            ],
            'token' => $response->json('data.token'),
            'token_type' => 'Bearer',
        ],
    ]);
    $this->withToken($response->json('data.token'))->getJson('/api/v1/user')->assertOk()->assertJsonPath('data.id', $user->id);
});

it('returns 422 with the errors of each invalid registration field', function () {
    User::factory()->create(['email' => 'sara@example.com']);

    $this->postJson('/api/v1/register', ['email' => 'sara@example.com', 'phone' => '123'])
        ->assertUnprocessable()
        ->assertJsonPath('success', false)
        ->assertJsonPath('errors.email', ['The email has already been taken.'])
        ->assertJsonValidationErrors(['name', 'email', 'phone', 'password']);

    $this->assertDatabaseEmpty('personal_access_tokens');
});

it('logs in and returns a token that works on protected routes', function () {
    $user = User::factory()->create(['password' => 'password']);

    $response = $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'password'])
        ->assertOk()
        ->assertJsonPath('data.user.id', $user->id)
        ->assertJsonPath('data.token_type', 'Bearer')
        ->assertJsonMissingPath('data.user.password');

    $this->withToken($response->json('data.token'))->getJson('/api/v1/user')->assertOk()->assertJsonPath('data.id', $user->id);
});

it('returns 401 with an email error for incorrect credentials', function () {
    $user = User::factory()->create();

    $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'wrong-password'])
        ->assertUnauthorized()
        ->assertExactJson([
            'success' => false,
            'message' => 'These credentials do not match our records.',
            'errors' => ['email' => ['These credentials do not match our records.']],
        ]);

    $this->assertDatabaseEmpty('personal_access_tokens');
});

it('returns 422 when login fields are missing or malformed', function (array $payload, array $invalidFields) {
    $this->postJson('/api/v1/login', $payload)->assertUnprocessable()->assertOnlyJsonValidationErrors($invalidFields);
})->with([
    'empty' => [[], ['email', 'password']],
    'malformed email' => [['email' => 'sara', 'password' => 'password'], ['email']],
    'email sent as a list' => [['email' => ['sara@example.com'], 'password' => 'password'], ['email']],
]);

it('returns 429 after five login attempts for the same email', function () {
    $user = User::factory()->create();
    $attempt = fn (string $email) => $this->postJson('/api/v1/login', ['email' => $email, 'password' => 'wrong-password']);

    foreach (range(1, 5) as $ignored) {
        $attempt($user->email)->assertUnauthorized();
    }

    $attempt(strtoupper($user->email))->assertTooManyRequests()->assertJsonPath('success', false)->assertHeader('Retry-After');
    $attempt('someone-else@example.com')->assertUnauthorized();
});

it('logs out only the device that asked', function () {
    $user = User::factory()->create();
    $laptop = $user->createToken('laptop')->plainTextToken;
    $phone = $user->createToken('phone')->plainTextToken;

    $this->withToken($laptop)->postJson('/api/v1/logout')
        ->assertOk()
        ->assertExactJson(['success' => true, 'message' => 'Logged out successfully.', 'data' => null]);

    Auth::forgetGuards();
    $this->withToken($laptop)->getJson('/api/v1/user')->assertUnauthorized();
    Auth::forgetGuards();
    $this->withToken($phone)->getJson('/api/v1/user')->assertOk();
});

it('returns 401 for a token older than seven days', function () {
    config(['sanctum.expiration' => 60 * 24 * 7]);
    $token = User::factory()->create()->createToken('api')->plainTextToken;

    $this->travel(8)->days();

    $this->withToken($token)->getJson('/api/v1/user')->assertUnauthorized();
});

it('returns 401 to guests', function (string $method, string $uri) {
    $this->json($method, $uri)
        ->assertUnauthorized()
        ->assertExactJson(['success' => false, 'message' => 'Unauthenticated.', 'errors' => null]);
})->with([['GET', '/api/v1/user'], ['POST', '/api/v1/logout']]);

it('allows browser requests only from the SPA', function (string $origin, bool $allowed) {
    $response = $this->withHeaders(['Origin' => $origin, 'Access-Control-Request-Method' => 'POST'])->options('/api/v1/login');

    expect($response->headers->get('Access-Control-Allow-Origin') === $origin)->toBe($allowed);
})->with([
    'SPA' => ['http://localhost:5173', true],
    'another site' => ['https://evil.example', false],
]);
