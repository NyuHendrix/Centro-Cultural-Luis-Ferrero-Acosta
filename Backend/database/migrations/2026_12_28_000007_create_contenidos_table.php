<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contenidos', function (Blueprint $table) {
            $table->id();
            $table->string('seccion');
            $table->string('titulo');
            $table->text('cuerpo');
            $table->string('imagen')->nullable();
            $table->unsignedInteger('orden')->default(1);
            $table->timestampsTz();
            $table->softDeletesTz();
            $table->index(['seccion', 'orden']);
            $table->index('titulo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contenidos');
    }
};
