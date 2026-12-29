<?php

namespace App\Http\Controllers;

use App\Models\Noticia;
use App\Support\ApiTransform;
use Illuminate\Http\Request;

class NoticiaController extends Controller
{
    public function index(Request $request)
    {
        $query = Noticia::query();
        if ($request->has('publicada')) {
            $query->where('publicada', filter_var($request->publicada, FILTER_VALIDATE_BOOLEAN));
        }
        $limit = min((int) $request->integer('_limit', 100), 100);
        return response()->json(ApiTransform::collection(
            $query->orderByDesc('fecha')->limit($limit)->get()
        ));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'titulo' => ['required', 'string', 'min:5', 'max:255'],
            'resumen' => ['required', 'string', 'min:10', 'max:500'],
            'cuerpo' => ['required', 'string', 'min:20'],
            'imagen' => ['nullable', 'string', 'max:2048'],
            'fecha' => ['sometimes', 'date'],
            'publicada' => ['sometimes', 'boolean'],
        ]);
        $validated['fecha'] ??= now();
        $noticia = Noticia::create($validated);
        return response()->json(ApiTransform::item($noticia), 201);
    }

    public function show(Noticia $noticia)
    {
        return response()->json(ApiTransform::item($noticia));
    }

    public function update(Request $request, Noticia $noticia)
    {
        $validated = $request->validate([
            'titulo' => ['sometimes', 'required', 'string', 'min:5', 'max:255'],
            'resumen' => ['sometimes', 'required', 'string', 'min:10', 'max:500'],
            'cuerpo' => ['sometimes', 'required', 'string', 'min:20'],
            'imagen' => ['nullable', 'string', 'max:2048'],
            'fecha' => ['sometimes', 'date'],
            'publicada' => ['sometimes', 'boolean'],
        ]);
        $noticia->update($validated);
        return response()->json(ApiTransform::item($noticia));
    }

    public function destroy(Noticia $noticia)
    {
        $noticia->delete();
        return response()->json(null, 204);
    }
}
