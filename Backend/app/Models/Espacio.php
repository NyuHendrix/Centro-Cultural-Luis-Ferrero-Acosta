<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Espacio extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'espacios';

    protected $fillable = [
        'nombre', 'tipo', 'capacidad', 'precio_hora', 'ubicacion',
        'descripcion', 'accesible', 'activo',
    ];

    protected function casts(): array
    {
        return [
            'capacidad' => 'integer',
            'precio_hora' => 'decimal:2',
            'accesible' => 'boolean',
            'activo' => 'boolean',
        ];
    }

    public function reservas(): HasMany
    {
        return $this->hasMany(Reserva::class);
    }

    public function eventos(): HasMany
    {
        return $this->hasMany(Evento::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('activo', true);
    }
}
