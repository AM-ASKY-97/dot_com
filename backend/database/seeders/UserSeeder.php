<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    private const int TOTAL = 3;

    /**
     * Create the test account, then top up to the target number of users.
     */
    public function run(): void
    {
        if (User::where('email', 'test@example.com')->doesntExist()) {
            User::factory()->create([
                'name' => 'Test User',
                'email' => 'test@example.com',
                'password' => 'password',
            ]);
        }

        User::factory()->count(max(0, self::TOTAL - User::count()))->create();
    }
}
