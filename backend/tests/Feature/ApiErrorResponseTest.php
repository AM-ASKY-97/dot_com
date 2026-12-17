<?php

use App\Models\Project;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

it('returns 404 with the short name of the missing model', function () {
    Route::get('/api/missing-model', fn () => throw (new ModelNotFoundException)->setModel(Project::class, [5]));

    $this->getJson('/api/missing-model')
        ->assertNotFound()
        ->assertExactJson(['success' => false, 'message' => 'Project not found.', 'errors' => null]);
});

it('returns 404 in the error structure for an unknown route', function () {
    $this->getJson('/api/missing-route')->assertNotFound()->assertJsonPath('success', false);
});

it('returns 405 in the error structure', function () {
    $this->getJson('/api/v1/login')->assertMethodNotAllowed()->assertJsonPath('success', false)->assertHeader('Allow');
});

it('returns 422 with the first error as the message and every error by field', function () {
    $this->postJson('/api/v1/login')
        ->assertUnprocessable()
        ->assertExactJson([
            'success' => false,
            'message' => 'The email field is required.',
            'errors' => [
                'email' => ['The email field is required.'],
                'password' => ['The password field is required.'],
            ],
        ]);
});

it('returns 401 to a guest whose request does not ask for JSON', function () {
    $this->get('/api/v1/user')->assertUnauthorized()->assertJsonPath('message', 'Unauthenticated.');
});

it('returns 500 for a database error and hides its details in production', function () {
    config(['app.debug' => false]);
    Route::get('/api/broken', fn () => DB::table('missing_table')->get());

    $this->getJson('/api/broken')
        ->assertInternalServerError()
        ->assertExactJson(['success' => false, 'message' => 'Something went wrong.', 'errors' => null]);
});

it('shows the message of an unexpected error while debugging', function () {
    config(['app.debug' => true]);
    Route::get('/api/broken', fn () => throw new RuntimeException('Useful detail.'));

    $this->getJson('/api/broken')->assertInternalServerError()->assertJsonPath('message', 'Useful detail.');
});
