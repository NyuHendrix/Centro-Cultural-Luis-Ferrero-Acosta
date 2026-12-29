<?php

namespace Database\Seeders;

use App\Models\Boleto;
use App\Models\Contenido;
use App\Models\Espacio;
use App\Models\Evento;
use App\Models\Noticia;
use App\Models\Reserva;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            $admin = User::updateOrCreate(
                ['email' => 'admin@orotina.go.cr'],
                [
                    'nombre' => 'Administrador',
                    'password' => Hash::make('Admin123!'),
                    'rol' => 'admin',
                    'avatar' => null,
                    'creado_en' => now(),
                ]
            );

            $usuario = User::updateOrCreate(
                ['email' => 'usuario@orotina.go.cr'],
                [
                    'nombre' => 'Usuario de prueba',
                    'password' => Hash::make('Usuario123!'),
                    'rol' => 'usuario_regular',
                    'avatar' => null,
                    'creado_en' => now(),
                ]
            );

            $teatro = Espacio::updateOrCreate(
                ['nombre' => 'Teatro Municipal'],
                [
                    'tipo' => 'teatro',
                    'capacidad' => 240,
                    'precio_hora' => 25000,
                    'ubicacion' => 'Edificio Cultural Orotina',
                    'descripcion' => 'Sala principal para teatro, danza y conciertos.',
                    'accesible' => true,
                    'activo' => true,
                ]
            );

            $galeria = Espacio::updateOrCreate(
                ['nombre' => 'Galería Orotina'],
                [
                    'tipo' => 'galeria',
                    'capacidad' => 80,
                    'precio_hora' => 12000,
                    'ubicacion' => 'Primer piso',
                    'descripcion' => 'Espacio para exposiciones y muestras.',
                    'accesible' => true,
                    'activo' => true,
                ]
            );

            $evento = Evento::updateOrCreate(
                ['titulo' => 'Noche Cultural de Orotina'],
                [
                    'espacio_id' => $teatro->id,
                    'categoria' => 'concierto',
                    'descripcion' => 'Presentación cultural abierta a la comunidad.',
                    'fecha' => now()->addMonth()->toDateString(),
                    'hora_inicio' => '19:00',
                    'hora_fin' => '21:00',
                    'aforo' => 240,
                    'precio' => 5000,
                    'publicado' => true,
                ]
            );

            Reserva::updateOrCreate(
                ['espacio_id' => $galeria->id, 'user_id' => $usuario->id, 'fecha' => now()->addWeek()->toDateString()],
                [
                    'hora_inicio' => '09:00',
                    'hora_fin' => '12:00',
                    'estado' => Reserva::PENDIENTE,
                    'motivo' => 'Montaje de exposición comunitaria.',
                    'creado_en' => now(),
                ]
            );

            for ($i = 1; $i <= 10; $i++) {
                Boleto::updateOrCreate(
                    ['codigo' => 'ORO-'.str_pad((string) $evento->id, 3, '0', STR_PAD_LEFT).'-'.str_pad((string) $i, 4, '0', STR_PAD_LEFT)],
                    [
                        'evento_id' => $evento->id,
                        'user_id' => null,
                        'precio' => 5000,
                        'estado' => 'disponible',
                    ]
                );
            }

            Noticia::updateOrCreate(
                ['titulo' => 'Centro Cultural abre nuevas convocatorias'],
                [
                    'resumen' => 'Convocatorias para actividades culturales comunitarias.',
                    'cuerpo' => 'El Centro Cultural Orotinense abre convocatorias para grupos culturales locales.',
                    'imagen' => null,
                    'fecha' => now(),
                    'publicada' => true,
                ]
            );

            Contenido::updateOrCreate(
                ['seccion' => 'historia', 'titulo' => 'Historia de Orotina'],
                [
                    'cuerpo' => 'Orotina cuenta con una rica historia cultural y ferroviaria en Costa Rica.',
                    'imagen' => null,
                    'orden' => 1,
                ]
            );
        });
    }
}
