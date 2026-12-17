<?php

namespace Database\Seeders;

use App\Models\Tag;
use Illuminate\Database\Seeder;

class TagSeeder extends Seeder
{
    private const array NAMES = ['Backend', 'Frontend', 'Bug', 'Feature', 'Documentation', 'Testing'];

    public function run(): void
    {
        foreach (self::NAMES as $name) {
            Tag::firstOrCreate(['name' => $name]);
        }
    }
}
