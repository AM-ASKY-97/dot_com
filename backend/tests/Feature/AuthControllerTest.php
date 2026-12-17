<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;

uses(RefreshDatabase::class);

const SPA_ORIGIN = 'http://localhost:5173';

beforeEach(function () {
    $this->withHeader('Origin', SPA_ORIGIN);
});

it('registers a user, logs them in and returns 201', function () {
    $response = $this->postJson('/api/register', [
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
            'id' => $user->id,
            'name' => 'Sara Ali',
            'email' => 'sara@example.com',
            'phone' => '0501234567',
            'created_at' => $user->created_at->toJSON(),
        ],
    ]);
    $this->assertAuthenticatedAs($user, 'web');
});

it('returns 422 with the errors of each invalid registration field', function () {
    User::factory()->create(['email' => 'sara@example.com']);

    $this->postJson('/api/register', ['email' => 'sara@example.com', 'phone' => '123'])
        ->assertUnprocessable()
        ->assertJsonPath('success', false)
        ->assertJsonPath('errors.email', ['The email has already been taken.'])
        ->assertJsonValidationErrors(['name', 'email', 'phone', 'password']);

    $this->assertGuest('web');
});

it('logs in and keeps the session for the next request', function () {
    $user = User::factory()->create(['password' => 'password']);

    $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])
        ->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('data.id', $user->id)
        ->assertJsonMissingPath('data.password')
        ->assertCookie(config('session.cookie'));

    $sessionId = session()->getId();
    Auth::forgetGuards();

    $this->withCredentials()
        ->withCookie(config('session.cookie'), $sessionId)
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('data.id', $user->id);
});

it('returns 401 with an email error for incorrect credentials', function () {
    $user = User::factory()->create();

    $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong-password'])
        ->assertUnauthorized()
        ->assertExactJson([
            'success' => false,
            'message' => 'These credentials do not match our records.',
            'errors' => ['email' => ['These credentials do not match our records.']],
        ]);

    $this->assertGuest('web');
});

it('returns 422 when login fields are missing or malformed', function (array $payload, array $invalidFields) {
    $this->postJson('/api/login', $payload)->assertUnprocessable()->assertOnlyJsonValidationErrors($invalidFields);
})->with([
    'empty' => [[], ['email', 'password']],
    'malformed email' => [['email' => 'sara', 'password' => 'password'], ['email']],
    'email sent as a list' => [['email' => ['sara@example.com'], 'password' => 'password'], ['email']],
]);

it('returns 429 after five login attempts for the same email', function () {
    $user = User::factory()->create();
    $attempt = fn (string $email) => $this->postJson('/api/login', ['email' => $email, 'password' => 'wrong-password']);

    foreach (range(1, 5) as $ignored) {
        $attempt($user->email)->assertUnauthorized();
    }

    $attempt(strtoupper($user->email))->assertTooManyRequests()->assertJsonPath('success', false)->assertHeader('Retry-After');
    $attempt('someone-else@example.com')->assertUnauthorized();
});

it('logs out and discards the session', function () {
    $this->actingAs(User::factory()->create())->withSession(['draft' => 'secret']);

    $this->postJson('/api/logout')
        ->assertOk()
        ->assertExactJson(['success' => true, 'message' => 'Logged out successfully.', 'data' => null])
        ->assertSessionMissing('draft');

    $this->assertGuest('web');
});

it('returns the logged in user', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->getJson('/api/user')->assertOk()->assertJsonPath('data.email', $user->email);
});

it('returns 401 to guests', function (string $method, string $uri) {
    $this->json($method, $uri)
        ->assertUnauthorized()
        ->assertExactJson(['success' => false, 'message' => 'Unauthenticated.', 'errors' => null]);
})->with([['GET', '/api/user'], ['POST', '/api/logout']]);

it('allows credentialed requests only from the SPA', function (string $origin, bool $allowed) {
    $response = $this->withHeaders(['Origin' => $origin, 'Access-Control-Request-Method' => 'POST'])->options('/api/login');

    expect($response->headers->get('Access-Control-Allow-Origin') === $origin)->toBe($allowed);
    $response->assertHeader('Access-Control-Allow-Credentials', 'true');
})->with([
    'SPA' => [SPA_ORIGIN, true],
    'another site' => ['https://evil.example', false],
]);
