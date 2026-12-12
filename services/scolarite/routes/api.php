<?php

use App\Http\Controllers\EleveController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => ['status' => 'ok', 'service' => 'scolarite']);

Route::get('/eleves', [EleveController::class, 'index']);
Route::get('/eleves/{eleve}', [EleveController::class, 'show'])->whereNumber('eleve');