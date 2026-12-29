<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('espacio_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->date('fecha');
            $table->time('hora_inicio');
            $table->time('hora_fin');
            $table->string('estado')->default('pendiente')->comment('pendiente, aprobada, rechazada o cancelada');
            $table->text('motivo')->nullable();
            $table->timestampTz('creado_en')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            $table->index(['espacio_id', 'fecha', 'hora_inicio', 'hora_fin'], 'reservas_availability_idx');
            $table->index(['user_id', 'fecha']);
            $table->index(['estado', 'fecha']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservas');
    }
};
