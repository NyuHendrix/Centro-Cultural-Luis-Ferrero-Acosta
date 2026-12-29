<?php

use App\Http\Controllers\BoletoController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ContenidoController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EventoController;
use App\Http\Controllers\EspacioController;
use App\Http\Controllers\NoticiaController;
use App\Http\Controllers\ReservaController;
use App\Http\Controllers\UsuarioController;
use Illuminate\Support\Facades\Route;

Route::post('login', [AuthController::class, 'login']);
Route::post('register', [AuthController::class, 'register']);
Route::apiResource('usuarios', UsuarioController::class);
Route::apiResource('espacios', EspacioController::class);
Route::apiResource('eventos', EventoController::class);
Route::get('eventos-publicados', [EventoController::class, 'publicados']);
Route::apiResource('reservas', ReservaController::class)->except(['show']);
Route::patch('reservas/{reserva}/aprobar', [ReservaController::class, 'aprobar']);
Route::patch('reservas/{reserva}/rechazar', [ReservaController::class, 'rechazar']);
Route::patch('reservas/{reserva}/cancelar', [ReservaController::class, 'cancelar']);
Route::apiResource('boletos', BoletoController::class);
Route::apiResource('noticias', NoticiaController::class);
Route::apiResource('contenido', ContenidoController::class);
Route::get('dashboard', DashboardController::class);
