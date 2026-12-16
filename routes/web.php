<?php

use Illuminate\Support\Facades\Route;

// Serve GreenTrack Blade View for all non-API SPA routes (MVC View Layer)
Route::view('/{any?}', 'app')->where('any', '^(?!api|up).*$');
