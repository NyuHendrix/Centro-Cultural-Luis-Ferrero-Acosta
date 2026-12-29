<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => 'Centro Cultural Orotina API',
    'status' => 'ok',
]));
