<?php

namespace App\Http\Controllers;

use App\Models\Contenido;
use App\Support\ApiTransform;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContenidoController extends Controller
{
    public function index(Request $request)
    {
        $query = Contenido::query();
        if ($request->filled('seccion')) {
            $query->where('seccion', $request->seccion);
        }
        return response()->json(ApiTransform::collection(
            $query->orderBy('orden')->orderBy('id')->get()
        ));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'seccion' => ['required', Rule::in(['historia', 'galeria_ferrocarril', 'teatro', 'baile', 'canto'])],
            'titulo' => ['required', 'string', 'min:4', 'max:255'],
            'cuerpo' => ['required', 'string', 'min:20'],
            'imagen' => ['nullable', 'string', 'max:2048'],
            'orden' => ['sometimes', 'integer', 'min:1'],
        ]);
        $contenido = Contenido::create($validated);
        return response()->json(ApiTransform::item($contenido), 201);
    }

    public function show(Contenido $contenido)
    {
        return response()->json(ApiTransform::item($contenido));
    }

    public function update(Request $request, Contenido $contenido)
    {
        $validated = $request->validate([
            'seccion' => ['sometimes', 'required', Rule::in(['historia', 'galeria_ferrocarril', 'teatro', 'baile', 'canto'])],
            'titulo' => ['sometimes', 'required', 'string', 'min:4', 'max:255'],
            'cuerpo' => ['sometimes', 'required', 'string', 'min:20'],
            'imagen' => ['nullable', 'string', 'max:2048'],
            'orden' => ['sometimes', 'integer', 'min:1'],
        ]);
        $contenido->update($validated);
        return response()->json(ApiTransform::item($contenido));
    }

    public function destroy(Contenido $contenido)
    {
        $contenido->delete();
        return response()->json(null, 204);
    }
}
