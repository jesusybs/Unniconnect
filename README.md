# UniConnect SCZ — Universidad A API

API desarrollada con NestJS, TypeScript, TypeORM y PostgreSQL para la gestión académica de Universidad A dentro del proyecto UniConnect SCZ.

## Requisitos previos

- Node.js (v20 o superior)
- Docker Desktop

## Cómo levantar el proyecto

1. Iniciar la base de datos PostgreSQL con Docker desde la raíz del repositorio:

```bash
docker compose up -d
```

2. Instalar dependencias e iniciar la API en modo desarrollo:

```bash
cd university-a-api
npm install
npm run start:dev
```

La API queda disponible en `http://localhost:3001/api`.

## Módulos y endpoints

### Estudiantes (`/api/students`)

- `GET /api/students` — Lista todos los estudiantes.
- `GET /api/students/active` — Lista los estudiantes con estado `ACTIVO`.
- `GET /api/students/document/:documento` — Busca estudiantes por documento.
- `GET /api/students/validate/:matricula` — Verifica si una matrícula existe y está activa.
- `GET /api/students/:id` — Busca un estudiante por su ID.

### Solicitudes de pasantías (`/api/internships`)

- `POST /api/internships` — Registra una nueva solicitud de pasantía (inicia en estado `PENDIENTE`).
- `GET /api/internships` — Lista todas las solicitudes registradas.
- `GET /api/internships/:id` — Busca una solicitud por ID.
- `GET /api/internships/student/:matricula` — Consulta las solicitudes de un estudiante por matrícula.
- `PATCH /api/internships/:id/status` — Actualiza el estado de una solicitud `PENDIENTE` a `APROBADA` o `RECHAZADA`.

### Ejemplo de registro (`POST /api/internships`)

```json
{
  "matricula": "UA-2026-001",
  "empresa": "Soluciones Tecnologicas SCZ",
  "area": "Desarrollo de Software",
  "horas": 240,
  "modalidad": "HIBRIDA"
}
```

## Pruebas

```bash
cd university-a-api
npm test
```
