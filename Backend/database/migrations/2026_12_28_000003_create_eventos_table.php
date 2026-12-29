<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('eventos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('espacio_id')->nullable()->constrained('espacios')->nullOnDelete();
            $table->string('titulo');
            $table->string('categoria');
            $table->text('descripcion')->nullable();
            $table->date('fecha');
            $table->time('hora_inicio');
            $table->time('hora_fin');
            $table->unsignedInteger('aforo');
            $table->decimal('precio', 12, 2)->default(0);
            $table->boolean('publicado')->default(false)->comment('false = borrador, true = visible');
            $table->timestampsTz();
            $table->softDeletesTz();
            $table->index(['publicado', 'fecha']);
            $table->index(['categoria', 'fecha']);
            $table->index('titulo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('eventos');
    }
};
