<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\ApiTransform;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UsuarioController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query();
        if ($request->filled('email')) {
            $query->where('email', strtolower(trim((string) $request->email)));
        }
        if ($request->filled('rol')) {
            $query->where('rol', $request->rol);
        }
        return response()->json(ApiTransform::collection($query->orderByDesc('id')->get()));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'min:3', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'max:255'],
            'rol' => ['required', Rule::in(['admin', 'usuario_regular'])],
            'avatar' => ['nullable', 'string', 'max:2048'],
        ]);
        $validated['email'] = strtolower(trim($validated['email']));
        $validated['password'] = Hash::make($validated['password']);
        $validated['creado_en'] = now();
        $user = User::create($validated);
        return response()->json(ApiTransform::item($user), 201);
    }

    public function show(User $usuario)
    {
        return response()->json(ApiTransform::item($usuario));
    }

    public function update(Request $request, User $usuario)
    {
        $validated = $request->validate([
            'nombre' => ['sometimes', 'required', 'string', 'min:3', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($usuario->id)],
            'password' => ['sometimes', 'required', 'string', 'min:6', 'max:255'],
            'rol' => ['sometimes', 'required', Rule::in(['admin', 'usuario_regular'])],
            'avatar' => ['nullable', 'string', 'max:2048'],
        ]);
        if (isset($validated['email'])) {
            $validated['email'] = strtolower(trim($validated['email']));
        }
        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        }
        $usuario->update($validated);
        return response()->json(ApiTransform::item($usuario));
    }

    public function destroy(User $usuario)
    {
        $usuario->delete();
        return response()->json(null, 204);
    }
}
