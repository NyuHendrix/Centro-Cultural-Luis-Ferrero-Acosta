<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('espacios', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('tipo');
            $table->unsignedInteger('capacidad');
            $table->decimal('precio_hora', 12, 2)->default(0);
            $table->string('ubicacion');
            $table->text('descripcion')->nullable();
            $table->boolean('accesible')->default(true);
            $table->boolean('activo')->default(true)->comment('Indica si acepta nuevas reservas');
            $table->timestampsTz();
            $table->softDeletesTz();
            $table->index(['activo', 'tipo']);
            $table->index('nombre');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('espacios');
    }
};
