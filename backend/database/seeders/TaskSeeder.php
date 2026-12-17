<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Sequence;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    private const int TOTAL = 30;

    /**
     * Top up to the target number of tasks. Requires UserSeeder, ProjectSeeder and TagSeeder.
     *
     * Projects are cycled, so each one gets tasks; about one task in five stays unassigned.
     */
    public function run(): void
    {
        $projectIds = Project::orderBy('id')->pluck('id');
        $userIds = User::pluck('id')->all();
        $tags = Tag::all();

        Task::factory()
            ->count(max(0, self::TOTAL - Task::withTrashed()->count()))
            ->state(new Sequence(
                fn (Sequence $sequence) => [
                    'project_id' => $projectIds[$sequence->index % $projectIds->count()],
                    'assigned_to' => fake()->optional(0.8)->randomElement($userIds),
                ],
            ))
            ->create()
            ->each(fn (Task $task) => $task->tags()->attach($tags->random(fake()->numberBetween(1, 3))));
    }
}
