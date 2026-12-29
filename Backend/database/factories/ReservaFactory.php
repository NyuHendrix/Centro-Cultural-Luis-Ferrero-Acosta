<?php

namespace Database\Factories;

use App\Models\Espacio;
use App\Models\Reserva;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ReservaFactory extends Factory
{
    protected $model = Reserva::class;
    public function definition(): array
    {
        return [
            'espacio_id' => Espacio::factory(),
            'user_id' => User::factory(),
            'fecha' => fake()->dateTimeBetween('now', '+1 year')->format('Y-m-d'),
            'hora_inicio' => '09:00',
            'hora_fin' => '11:00',
            'estado' => fake()->randomElement(['pendiente', 'aprobada', 'rechazada', 'cancelada']),
            'motivo' => fake()->sentence(),
            'creado_en' => now(),
        ];
    }
    public function pending(): static { return $this->state(fn () => ['estado' => Reserva::PENDIENTE]); }
}
