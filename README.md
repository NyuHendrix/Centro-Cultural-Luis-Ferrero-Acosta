# Centro Cultural de Orotina

El proyecto está organizado en dos carpetas:

- `Frontend/`: aplicación React con Vite.
- `Backend/`: espacio preparado para implementar la API y la conexión con PostgreSQL.

## Frontend

Requisitos: Node.js 20.19 o superior y npm 10 o superior.

Desde `Frontend/`, instala las dependencias manualmente cuando quieras preparar el entorno, copia `.env.example` como `.env` y ejecuta `npm run dev`.

La aplicación espera una API en `http://localhost:3000` (`VITE_API_URL`). Actualmente el backend aún no está implementado, por lo que las funciones que requieren datos de la API no estarán disponibles hasta conectarlo.

Comandos disponibles desde `Frontend/`:

- `npm run dev`: inicia Vite.
- `npm run build`: genera la versión de producción en `dist/`.
- `npm test`: ejecuta las pruebas con Jest.
- `npm run lint`: ejecuta ESLint.

## Backend y PostgreSQL

Consulta `Backend/README.md` y `Backend/.env.example` para la configuración inicial. No se instaló ningún paquete ni se generó una base de datos.
