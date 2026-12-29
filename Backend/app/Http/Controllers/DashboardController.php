<?php

namespace App\Http\Controllers;

use App\Models\Boleto;
use App\Models\Espacio;
use App\Models\Reserva;
use App\Models\User;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $reservas = Reserva::query();
        $porEspacio = Espacio::query()
            ->withCount('reservas')
            ->orderBy('nombre')
            ->get()
            ->map(fn ($espacio) => [
                'nombre' => strlen($espacio->nombre) > 22 ? substr($espacio->nombre, 0, 22).'…' : $espacio->nombre,
                'reservas' => $espacio->reservas_count,
            ]);
        $porEstado = collect(['pendiente', 'aprobada', 'rechazada', 'cancelada'])
            ->map(fn ($estado) => [
                'estado' => $estado,
                'total' => Reserva::where('estado', $estado)->count(),
            ]);

        return response()->json([
            'kpis' => [
                'reservasTotales' => (clone $reservas)->count(),
                'reservasPendientes' => Reserva::where('estado', 'pendiente')->count(),
                'ingresos' => Boleto::where('estado', 'pagado')->sum('precio'),
                'usuariosActivos' => User::count(),
            ],
            'porEspacio' => $porEspacio,
            'porEstado' => $porEstado,
        ]);
    }
}
