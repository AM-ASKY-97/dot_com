<?php

use Illuminate\Support\Facades\DB;

arch('controllers reach the database only through services')
    ->expect('App\Http\Controllers')
    ->not->toUse(['App\Repositories', DB::class]);

arch('services depend on repository interfaces, not on Eloquent repositories')
    ->expect('App\Services')
    ->not->toUse('App\Repositories\Eloquent');

arch('no debugging calls are left in the code')
    ->expect(['dd', 'dump', 'ray', 'var_dump'])
    ->not->toBeUsed();
