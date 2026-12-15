<?php

use App\Http\Controllers\StudentController;
use Illuminate\Support\Facades\Route;

Route::prefix('students')->group(function () {
    Route::get('/', [StudentController::class, 'index']);
    Route::get('/active', [StudentController::class, 'active']);
    Route::get('/document/{identityNumber}', [StudentController::class, 'findByDocument']);
    Route::get('/validate/{studentCode}', [StudentController::class, 'validateEnrollment']);
    Route::get('/{id}', [StudentController::class, 'show'])->whereNumber('id');
    Route::post('/', [StudentController::class, 'store']);
});
