<?php

namespace Database\Factories;

use App\Models\Boleto;
use App\Models\Evento;
use Illuminate\Database\Eloquent\Factories\Factory;

class BoletoFactory extends Factory
{
    protected $model = Boleto::class;
    public function definition(): array
    {
        return [
            'evento_id' => Evento::factory(),
            'user_id' => null,
            'codigo' => 'ORO-'.fake()->unique()->bothify('???-###'),
            'precio' => fake()->numberBetween(0, 10000),
            'estado' => fake()->randomElement(['disponible', 'reservado', 'pagado', 'usado', 'cancelado']),
        ];
    }
}
