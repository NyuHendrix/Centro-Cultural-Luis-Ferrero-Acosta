<?php

namespace Database\Factories;

use App\Models\Espacio;
use Illuminate\Database\Eloquent\Factories\Factory;

class EspacioFactory extends Factory
{
    protected $model = Espacio::class;
    public function definition(): array
    {
        return [
            'nombre' => fake()->unique()->words(3, true),
            'tipo' => fake()->randomElement(['teatro', 'danza', 'galeria', 'taller', 'aire_libre', 'multiuso']),
            'capacidad' => fake()->numberBetween(20, 300),
            'precio_hora' => fake()->numberBetween(5000, 50000),
            'ubicacion' => fake()->address(),
            'descripcion' => fake()->sentence(),
            'accesible' => fake()->boolean(80),
            'activo' => true,
        ];
    }
    public function inactive(): static { return $this->state(fn () => ['activo' => false]); }
}
