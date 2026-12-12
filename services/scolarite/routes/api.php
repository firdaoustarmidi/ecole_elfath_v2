<?php

use App\Http\Controllers\EleveController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => ['status' => 'ok', 'service' => 'scolarite']);

Route::get('/eleves', [EleveController::class, 'index']);
Route::post('/eleves', [EleveController::class, 'store']);
Route::get('/eleves/{eleve}', [EleveController::class, 'show'])->whereNumber('eleve');
Route::put('/eleves/{eleve}', [EleveController::class, 'update'])->whereNumber('eleve');
Route::delete('/eleves/{eleve}', [EleveController::class, 'destroy'])->whereNumber('eleve');