<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Contenido extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'contenidos';

    protected $fillable = [
        'seccion', 'titulo', 'cuerpo', 'imagen', 'orden',
    ];

    protected function casts(): array
    {
        return [
            'orden' => 'integer',
        ];
    }

    public function scopePorSeccion(Builder $query, string $seccion): Builder
    {
        return $query->where('seccion', $seccion);
    }
}
