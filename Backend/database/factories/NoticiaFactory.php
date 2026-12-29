<?php

namespace Database\Factories;

use App\Models\Noticia;
use Illuminate\Database\Eloquent\Factories\Factory;

class NoticiaFactory extends Factory
{
    protected $model = Noticia::class;
    public function definition(): array
    {
        return [
            'titulo' => fake()->sentence(),
            'resumen' => fake()->paragraph(),
            'cuerpo' => fake()->paragraphs(3, true),
            'imagen' => null,
            'fecha' => fake()->dateTimeBetween('-1 year', 'now'),
            'publicada' => fake()->boolean(80),
        ];
    }
}
