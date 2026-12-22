<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;

// The page keeps everything in the browser, so it needs no session or cookies.
Route::view('/', 'clock', [
    'initialNumberOfPlayers' => 4,
    'minimumPlayers' => 1,
    'maximumPlayers' => 16,
    'initialSeconds' => 600,
    'incrementSeconds' => 5,
    'delaySeconds' => 0,
])->name('clock')->withoutMiddleware('web');
