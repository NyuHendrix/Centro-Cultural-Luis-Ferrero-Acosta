<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\ApiTransform;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', strtolower(trim($credentials['email'])))->first();
        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Correo o contraseña incorrectos.'],
            ]);
        }

        $session = ApiTransform::item($user);
        $session['token'] = 'caco.'.base64_encode($user->id.':'.now()->timestamp);
        $session['emitidoEn'] = now()->toISOString();
        return response()->json($session);
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'min:3', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'max:255'],
        ]);
        $validated['email'] = strtolower(trim($validated['email']));
        $validated['password'] = Hash::make($validated['password']);
        $validated['rol'] = 'usuario_regular';
        $validated['avatar'] = null;
        $validated['creado_en'] = now();

        $user = User::create($validated);
        $session = ApiTransform::item($user);
        $session['token'] = 'caco.'.base64_encode($user->id.':'.now()->timestamp);
        $session['emitidoEn'] = now()->toISOString();
        return response()->json($session, 201);
    }
}
