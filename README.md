# Centro Cultural de Orotina

Aplicacion React creada con Vite para consultar espacios, eventos, noticias y gestionar reservas.

## Requisitos

- Node.js 20.19 o superior
- npm 10 o superior

## Configuracion inicial

```powershell
npm ci
Copy-Item .env.example .env
npm start
```

La aplicacion estará disponible en `http://localhost:5173` y la API local JSON Server en `http://localhost:4000`.

## Comandos

- `npm start`: inicia la API local y Vite.
- `npm run dev`: inicia solo la aplicacion web.
- `npm run server`: inicia solo JSON Server.
- `npm run build`: genera la version de produccion en `dist`.
- `npm test`: ejecuta las pruebas con Jest.
- `npm run lint`: ejecuta ESLint.
