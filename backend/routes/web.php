<?php

use Illuminate\Support\Facades\Route;

// Dashboard web Istithoah Center (UI Blade + API v1 Sanctum).
Route::get('/', fn () => view('dashboard'));
Route::get('/dashboard/{any?}', fn () => view('dashboard'))->where('any', '.*');
