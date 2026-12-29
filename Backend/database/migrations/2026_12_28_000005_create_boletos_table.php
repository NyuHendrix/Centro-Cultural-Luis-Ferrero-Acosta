<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('boletos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('evento_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('codigo')->unique();
            $table->decimal('precio', 12, 2)->default(0);
            $table->string('estado')->default('disponible')->comment('disponible, reservado, pagado, usado o cancelado');
            $table->timestampsTz();
            $table->softDeletesTz();
            $table->index(['evento_id', 'estado']);
            $table->index(['user_id', 'estado']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('boletos');
    }
};
