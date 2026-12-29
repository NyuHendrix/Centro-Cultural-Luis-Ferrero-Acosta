<?php

namespace App\Http\Controllers;

use App\Models\Boleto;
use App\Support\ApiTransform;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class BoletoController extends Controller
{
    public function index(Request $request)
    {
        $query = Boleto::query();
        if ($request->filled('eventoId')) {
            $query->where('evento_id', $request->eventoId);
        }
        if ($request->filled('usuarioId')) {
            $query->where('user_id', $request->usuarioId);
        }
        if ($request->filled('estado')) {
            $query->where('estado', $request->estado);
        }
        return response()->json(ApiTransform::collection($query->orderByDesc('id')->get()));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'eventoId' => ['required', 'integer', 'exists:eventos,id'],
            'usuarioId' => ['nullable', 'integer', 'exists:users,id'],
            'codigo' => ['required', 'string', 'max:64', 'unique:boletos,codigo'],
            'precio' => ['required', 'numeric', 'min:0'],
            'estado' => ['required', Rule::in(['disponible', 'reservado', 'pagado', 'usado', 'cancelado'])],
        ]);

        $boleto = DB::transaction(function () use ($validated) {
            return Boleto::create([
                'evento_id' => $validated['eventoId'],
                'user_id' => $validated['usuarioId'] ?? null,
                'codigo' => $validated['codigo'],
                'precio' => $validated['precio'],
                'estado' => $validated['estado'],
            ]);
        });
        return response()->json(ApiTransform::item($boleto), 201);
    }

    public function show(Boleto $boleto)
    {
        return response()->json(ApiTransform::item($boleto));
    }

    public function update(Request $request, Boleto $boleto)
    {
        $validated = $request->validate([
            'eventoId' => ['sometimes', 'integer', 'exists:eventos,id'],
            'usuarioId' => ['nullable', 'integer', 'exists:users,id'],
            'codigo' => ['sometimes', 'string', 'max:64', Rule::unique('boletos', 'codigo')->ignore($boleto->id)],
            'precio' => ['sometimes', 'numeric', 'min:0'],
            'estado' => ['sometimes', Rule::in(['disponible', 'reservado', 'pagado', 'usado', 'cancelado'])],
        ]);
        $mapped = [];
        foreach ($validated as $key => $value) {
            if ($key === 'eventoId') $mapped['evento_id'] = $value;
            elseif ($key === 'usuarioId') $mapped['user_id'] = $value;
            else $mapped[$key] = $value;
        }
        $boleto->update($mapped);
        return response()->json(ApiTransform::item($boleto));
    }

    public function destroy(Boleto $boleto)
    {
        $boleto->delete();
        return response()->json(null, 204);
    }
}
