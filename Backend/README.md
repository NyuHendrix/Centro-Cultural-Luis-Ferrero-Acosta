# Backend Laravel

API REST para el Centro Cultural Orotinense, compatible con el frontend React.

## Requisitos

- PHP 8.2+
- Composer
- Laravel 12
- MySQL 8, PostgreSQL 15 o SQLite

## Instalación

```bash
cd Backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

La API usa `http://127.0.0.1:8000/api` y el frontend debe tener `VITE_API_URL=http://127.0.0.1:8000/api`.

## Diagrama ER

```mermaid
erDiagram
    USERS ||--o{ RESERVAS : solicita
    USERS ||--o{ BOLETOS : posee
    ESPACIOS ||--o{ RESERVAS : recibe
    ESPACIOS ||--o{ EVENTOS : alberga
    EVENTOS ||--o{ BOLETOS : genera
    USERS {
        bigint id PK
        string email UK
        string rol
    }
    ESPACIOS {
        bigint id PK
        string nombre
        integer capacidad
        decimal precio_hora
    }
    EVENTOS {
        bigint id PK
        bigint espacio_id FK
        date fecha
        decimal precio
    }
    RESERVAS {
        bigint id PK
        bigint espacio_id FK
        bigint user_id FK
        date fecha
        string estado
    }
    BOLETOS {
        bigint id PK
        bigint evento_id FK
        bigint user_id FK
        string codigo UK
        string estado
    }
    NOTICIAS {
        bigint id PK
        datetime fecha
    }
    CONTENIDOS {
        bigint id PK
        string seccion
        integer orden
    }
```

## Decisiones

- Se usa MySQL por compatibilidad con XAMPP/local; PostgreSQL y SQLite son intercambiables mediante `.env`.
- Los estados se almacenan como `string` y se validan en controladores, porque el frontend ya los usa como valores públicos.
- Las reservas dependen de usuario y espacio y restringen su eliminación para evitar huérfanos.
- Los boletos usan `cascade`/`restrict` según dependencia y permiten `user_id` nulo mientras están disponibles.
- Se usa soft delete en entidades maestras para conservar historial.
- Se excluye un paquete de auditoría externo: los `timestamps` y soft deletes dejan trazabilidad básica sin una dependencia adicional.

## Checklist de validaciones FormRequest

- Usuarios: nombre mínimo 3, email único normalizado, contraseña mínima 6, rol permitido.
- Espacios: nombre mínimo 4, capacidad positiva, precio no negativo, tipo permitido.
- Eventos: espacio existente, fecha válida, hora fin posterior, aforo positivo, categoría válida.
- Reservas: usuario/espacio existentes, fecha presente o futura, hora fin posterior y sin solapamiento activo.
- Boletos: evento existente, código único, precio no negativo y estado permitido.
- Noticias: título/resumen/cuerpo mínimos y fecha válida.
- Contenido: sección permitida, título/cuerpo mínimos y orden positivo.
