<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\ProjectController;
use App\Http\Controllers\Api\V1\TagController;
use App\Http\Controllers\Api\V1\TaskController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Registered in bootstrap/app.php with the "/api" prefix and the "api"
| middleware group. Protected routes need an "Authorization: Bearer" token.
|
*/

// Without this, MySQL would read an ID like "1abc" as 1.
Route::patterns(['project' => '[0-9]+', 'task' => '[0-9]+', 'tag' => '[0-9]+']);

Route::prefix('v1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
        Route::get('/dashboard', DashboardController::class);

        Route::apiResource('projects', ProjectController::class);

        // scoped() returns 404 when the task does not belong to the project in the URL.
        Route::apiResource('projects.tasks', TaskController::class)->scoped();
        Route::get('/my-tasks', [TaskController::class, 'myTasks']);
        Route::patch('/tasks/{task}/status', [TaskController::class, 'updateStatus']);

        Route::apiResource('tags', TagController::class);
    });
});
