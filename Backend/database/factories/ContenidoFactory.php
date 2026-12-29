<?php

namespace Database\Factories;

use App\Models\Contenido;
use Illuminate\Database\Eloquent\Factories\Factory;

class ContenidoFactory extends Factory
{
    protected $model = Contenido::class;
    public function definition(): array
    {
        return [
            'seccion' => fake()->randomElement(['historia', 'galeria_ferrocarril', 'teatro', 'baile', 'canto']),
            'titulo' => fake()->sentence(3),
            'cuerpo' => fake()->paragraphs(2, true),
            'imagen' => null,
            'orden' => fake()->numberBetween(1, 20),
        ];
    }
}
