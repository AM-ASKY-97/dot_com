<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

it('lists every registered user by name, without private fields', function () {
    $zaid = User::factory()->create(['name' => 'Zaid']);
    $aisha = User::factory()->create(['name' => 'Aisha', 'phone' => '0501234567']);
    Sanctum::actingAs($zaid);

    $this->getJson('/api/v1/users')
        ->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('data', [
            ['id' => $aisha->id, 'name' => 'Aisha', 'email' => $aisha->email],
            ['id' => $zaid->id, 'name' => 'Zaid', 'email' => $zaid->email],
        ]);
});

it('rejects guests', function () {
    $this->getJson('/api/v1/users')->assertUnauthorized();
});
