<?php

namespace Database\Factories;

use App\Models\Espacio;
use App\Models\Evento;
use Illuminate\Database\Eloquent\Factories\Factory;

class EventoFactory extends Factory
{
    protected $model = Evento::class;
    public function definition(): array
    {
        return [
            'espacio_id' => Espacio::factory(),
            'titulo' => fake()->sentence(4),
            'categoria' => fake()->randomElement(['teatro', 'baile', 'canto', 'exposicion', 'taller', 'feria', 'concierto']),
            'descripcion' => fake()->paragraph(),
            'fecha' => fake()->dateTimeBetween('now', '+1 year')->format('Y-m-d'),
            'hora_inicio' => '18:00',
            'hora_fin' => '20:00',
            'aforo' => fake()->numberBetween(20, 300),
            'precio' => fake()->numberBetween(0, 10000),
            'publicado' => fake()->boolean(70),
        ];
    }
    public function published(): static { return $this->state(fn () => ['publicado' => true]); }
}
