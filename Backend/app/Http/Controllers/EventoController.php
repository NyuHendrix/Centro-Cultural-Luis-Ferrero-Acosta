<?php

namespace App\Http\Controllers;

use App\Models\Evento;
use App\Support\ApiTransform;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EventoController extends Controller
{
    public function index(Request $request)
    {
        $query = Evento::query();
        if ($request->has('publicado')) {
            $query->where('publicado', filter_var($request->publicado, FILTER_VALIDATE_BOOLEAN));
        }
        if ($request->filled('categoria')) {
            $query->where('categoria', $request->categoria);
        }
        $limit = min((int) $request->integer('_limit', 100), 100);
        return response()->json(ApiTransform::collection(
            $query->orderByDesc('fecha')->limit($limit)->get()
        ));
    }

    public function publicados()
    {
        return response()->json(ApiTransform::collection(
            Evento::publicados()->where('fecha', '>=', now()->toDateString())->orderBy('fecha')->get()
        ));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'espacioId' => ['required', 'integer', 'exists:espacios,id'],
            'titulo' => ['required', 'string', 'min:5', 'max:255'],
            'categoria' => ['required', Rule::in(['teatro', 'baile', 'canto', 'exposicion', 'taller', 'feria', 'concierto'])],
            'descripcion' => ['nullable', 'string'],
            'fecha' => ['required', 'date'],
            'horaInicio' => ['required', 'date_format:H:i'],
            'horaFin' => ['required', 'date_format:H:i', 'after:horaInicio'],
            'aforo' => ['required', 'integer', 'min:1'],
            'precio' => ['sometimes', 'numeric', 'min:0'],
            'publicado' => ['sometimes', 'boolean'],
        ]);
        $validated['espacio_id'] = $validated['espacioId'];
        $validated['hora_inicio'] = $validated['horaInicio'];
        $validated['hora_fin'] = $validated['horaFin'];
        unset($validated['espacioId'], $validated['horaInicio'], $validated['horaFin']);
        $evento = Evento::create($validated);
        return response()->json(ApiTransform::item($evento), 201);
    }

    public function show(Evento $evento)
    {
        return response()->json(ApiTransform::item($evento));
    }

    public function update(Request $request, Evento $evento)
    {
        $validated = $request->validate([
            'espacioId' => ['sometimes', 'required', 'integer', 'exists:espacios,id'],
            'titulo' => ['sometimes', 'required', 'string', 'min:5', 'max:255'],
            'categoria' => ['sometimes', 'required', Rule::in(['teatro', 'baile', 'canto', 'exposicion', 'taller', 'feria', 'concierto'])],
            'descripcion' => ['nullable', 'string'],
            'fecha' => ['sometimes', 'required', 'date'],
            'horaInicio' => ['sometimes', 'required', 'date_format:H:i'],
            'horaFin' => ['sometimes', 'required', 'date_format:H:i'],
            'aforo' => ['sometimes', 'required', 'integer', 'min:1'],
            'precio' => ['sometimes', 'numeric', 'min:0'],
            'publicado' => ['sometimes', 'boolean'],
        ]);
        foreach (['espacioId' => 'espacio_id', 'horaInicio' => 'hora_inicio', 'horaFin' => 'hora_fin'] as $source => $target) {
            if (isset($validated[$source])) {
                $validated[$target] = $validated[$source];
                unset($validated[$source]);
            }
        }
        $evento->update($validated);
        return response()->json(ApiTransform::item($evento));
    }

    public function destroy(Evento $evento)
    {
        $evento->delete();
        return response()->json(null, 204);
    }
}
