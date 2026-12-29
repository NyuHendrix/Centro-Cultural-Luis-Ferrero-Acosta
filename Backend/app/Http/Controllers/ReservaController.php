<?php

namespace App\Http\Controllers;

use App\Models\Reserva;
use App\Support\ApiTransform;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReservaController extends Controller
{
    public function index(Request $request)
    {
        $query = Reserva::query();
        if ($request->filled('usuarioId')) {
            $query->where('user_id', $request->usuarioId);
        }
        if ($request->filled('espacioId')) {
            $query->where('espacio_id', $request->espacioId);
        }
        if ($request->filled('fecha')) {
            $query->whereDate('fecha', $request->fecha);
        }
        if ($request->filled('estado')) {
            $query->where('estado', $request->estado);
        }
        $order = $request->_order === 'asc' ? 'asc' : 'desc';
        return response()->json(ApiTransform::collection(
            $query->orderBy('fecha', $order)->orderBy('hora_inicio')->get()
        ));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'espacioId' => ['required', 'integer', 'exists:espacios,id'],
            'usuarioId' => ['required', 'integer', 'exists:users,id'],
            'fecha' => ['required', 'date', 'after_or_equal:today'],
            'horaInicio' => ['required', 'date_format:H:i'],
            'horaFin' => ['required', 'date_format:H:i', 'after:horaInicio'],
            'motivo' => ['nullable', 'string', 'min:10', 'max:2000'],
        ]);

        $solapada = Reserva::activas()
            ->where('espacio_id', $validated['espacioId'])
            ->whereDate('fecha', $validated['fecha'])
            ->where('hora_inicio', '<', $validated['horaFin'])
            ->where('hora_fin', '>', $validated['horaInicio'])
            ->exists();

        if ($solapada) {
            return response()->json(['message' => 'El espacio ya está reservado en ese horario.'], 409);
        }

        $reserva = DB::transaction(function () use ($validated) {
            return Reserva::create([
                'espacio_id' => $validated['espacioId'],
                'user_id' => $validated['usuarioId'],
                'fecha' => $validated['fecha'],
                'hora_inicio' => $validated['horaInicio'],
                'hora_fin' => $validated['horaFin'],
                'motivo' => $validated['motivo'] ?? null,
                'estado' => Reserva::PENDIENTE,
                'creado_en' => now(),
            ]);
        });
        return response()->json(ApiTransform::item($reserva), 201);
    }

    public function update(Request $request, Reserva $reserva)
    {
        $validated = $request->validate([
            'espacioId' => ['sometimes', 'integer', 'exists:espacios,id'],
            'usuarioId' => ['sometimes', 'integer', 'exists:users,id'],
            'fecha' => ['sometimes', 'date'],
            'horaInicio' => ['sometimes', 'date_format:H:i'],
            'horaFin' => ['sometimes', 'date_format:H:i'],
            'estado' => ['sometimes', 'string', 'in:pendiente,aprobada,rechazada,cancelada'],
            'motivo' => ['nullable', 'string', 'max:2000'],
        ]);
        $mapped = [];
        foreach ($validated as $key => $value) {
            $mapped = match ($key) {
                'espacioId' => array_merge($mapped, ['espacio_id' => $value]),
                'usuarioId' => array_merge($mapped, ['user_id' => $value]),
                'horaInicio' => array_merge($mapped, ['hora_inicio' => $value]),
                'horaFin' => array_merge($mapped, ['hora_fin' => $value]),
                default => array_merge($mapped, [$key => $value]),
            };
        }
        $reserva->update($mapped);
        return response()->json(ApiTransform::item($reserva));
    }

    public function destroy(Reserva $reserva)
    {
        $reserva->delete();
        return response()->json(null, 204);
    }

    public function aprobar(Reserva $reserva) { return $this->changeStatus($reserva, Reserva::APROBADA); }
    public function rechazar(Reserva $reserva) { return $this->changeStatus($reserva, Reserva::RECHAZADA); }
    public function cancelar(Reserva $reserva) { return $this->changeStatus($reserva, Reserva::CANCELADA); }

    private function changeStatus(Reserva $reserva, string $estado)
    {
        $reserva->update(['estado' => $estado]);
        return response()->json(ApiTransform::item($reserva));
    }
}
