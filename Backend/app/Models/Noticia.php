<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Noticia extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'noticias';

    protected $fillable = [
        'titulo', 'resumen', 'cuerpo', 'imagen', 'fecha', 'publicada',
    ];

    protected function casts(): array
    {
        return [
            'fecha' => 'datetime',
            'publicada' => 'boolean',
        ];
    }

    public function scopePublicadas(Builder $query): Builder
    {
        return $query->where('publicada', true);
    }
}
