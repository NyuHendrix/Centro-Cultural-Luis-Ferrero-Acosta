<?php

namespace App\Http\Controllers;

use App\Models\Espacio;
use App\Support\ApiTransform;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EspacioController extends Controller
{
    public function index(Request $request)
    {
        $query = Espacio::query();
        if ($request->has('activo')) {
            $query->where('activo', filter_var($request->activo, FILTER_VALIDATE_BOOLEAN));
        }
        if ($request->filled('tipo')) {
            $query->where('tipo', $request->tipo);
        }
        return response()->json(ApiTransform::collection($query->orderBy('nombre')->get()));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'min:4', 'max:255'],
            'tipo' => ['required', Rule::in(['teatro', 'danza', 'galeria', 'taller', 'aire_libre', 'multiuso'])],
            'capacidad' => ['required', 'integer', 'min:1', 'max:100000'],
            'precioHora' => ['required', 'numeric', 'min:0'],
            'ubicacion' => ['required', 'string', 'max:255'],
            'descripcion' => ['nullable', 'string'],
            'accesible' => ['sometimes', 'boolean'],
            'activo' => ['sometimes', 'boolean'],
        ]);
        $validated['precio_hora'] = $validated['precioHora'];
        unset($validated['precioHora']);
        $espacio = Espacio::create($validated);
        return response()->json(ApiTransform::item($espacio), 201);
    }

    public function show(Espacio $espacio)
    {
        return response()->json(ApiTransform::item($espacio));
    }

    public function update(Request $request, Espacio $espacio)
    {
        $validated = $request->validate([
            'nombre' => ['sometimes', 'required', 'string', 'min:4', 'max:255'],
            'tipo' => ['sometimes', 'required', Rule::in(['teatro', 'danza', 'galeria', 'taller', 'aire_libre', 'multiuso'])],
            'capacidad' => ['sometimes', 'required', 'integer', 'min:1', 'max:100000'],
            'precioHora' => ['sometimes', 'required', 'numeric', 'min:0'],
            'ubicacion' => ['sometimes', 'required', 'string', 'max:255'],
            'descripcion' => ['nullable', 'string'],
            'accesible' => ['sometimes', 'boolean'],
            'activo' => ['sometimes', 'boolean'],
        ]);
        if (isset($validated['precioHora'])) {
            $validated['precio_hora'] = $validated['precioHora'];
            unset($validated['precioHora']);
        }
        $espacio->update($validated);
        return response()->json(ApiTransform::item($espacio));
    }

    public function destroy(Espacio $espacio)
    {
        $espacio->delete();
        return response()->json(null, 204);
    }
}
