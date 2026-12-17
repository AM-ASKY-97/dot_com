<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Sequence;
use Illuminate\Database\Seeder;

class ProjectSeeder extends Seeder
{
    private const int TOTAL = 5;

    /**
     * Top up to the target number of projects. Requires UserSeeder.
     *
     * Owners are cycled rather than random, so every user owns a project.
     */
    public function run(): void
    {
        $ownerIds = User::orderBy('id')->pluck('id');

        Project::factory()
            ->count(max(0, self::TOTAL - Project::count()))
            ->state(new Sequence(
                fn (Sequence $sequence) => ['user_id' => $ownerIds[$sequence->index % $ownerIds->count()]],
            ))
            ->create();
    }
}
