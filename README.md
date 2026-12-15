# UniConnect SCZ

Ecosistema de integración académica compuesto por las APIs universitarias independientes y el centralizador **UniConnect API**, utilizando el **patrón de diseño Adapter** para unificar esquemas heterogéneos bajo el contrato consolidado [`academic-record.interface.ts`](uniconnect-api/src/universities/interfaces/academic-record.interface.ts).

## Arquitectura de servicios

| Servicio | Carpeta | Framework / BD | Puerto | Nomenclatura / Escala |
| --- | --- | --- | --- | --- |
| **Universidad A API** | `university-a-api/` | NestJS + TypeORM + PostgreSQL (`5437`) | `3001` | Español (`matricula`, `documento`, `nombres`, `apellidos`, `carrera`, `semestre`, `promedio` `0–100`, `estado`) |
| **Universidad B API** | `university-b-api/` | Laravel + Eloquent + MySQL (`3309`) | `3002` | Inglés (`student_code`, `identity_number`, `first_name`, `last_name`, `program`, `academic_level`, `gpa` `0–20`, `academic_status` `1/2/3`) |
| **UniConnect Centralizador** | `uniconnect-api/` | NestJS (Patrón Adapter) | `3003` | Contrato consolidado `AcademicRecord` (escala normalizada `0–100`, estados `ACTIVO` \| `INACTIVO` \| `GRADUADO`) |

## Cómo levantar las bases de datos (Docker)

```bash
docker compose up -d
```

## Cómo levantar cada servicio

### 1. Universidad A (`http://localhost:3001/api`)

```bash
cd university-a-api
npm install
npm run start:dev
```

### 2. Universidad B (`http://localhost:3002/api`)

```bash
cd university-b-api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=3002
```

### 3. Centralizador UniConnect (`http://localhost:3003/api`)

```bash
cd uniconnect-api
npm install
npm run start:dev
```

## Endpoints del Centralizador (`uniconnect-api`)

- `GET /api/universities/students` — Consolida todos los estudiantes de Universidad A y Universidad B en formato `AcademicRecord`.
- `GET /api/universities/students/active` — Consolida los estudiantes activos de todas las universidades.
- `GET /api/universities/:university/students` — Lista estudiantes de `university-a` o `university-b`.
- `GET /api/universities/:university/students/active` — Lista estudiantes activos de la universidad indicada.
- `GET /api/universities/:university/students/document/:document` — Busca por documento en la universidad indicada.
- `GET /api/universities/:university/students/validate/:code` — Valida una matrícula/código en la universidad indicada.

## Pruebas

```bash
# Universidad A
cd university-a-api && npm test

# Universidad B
cd university-b-api && php artisan test

# UniConnect Centralizador
cd uniconnect-api && npm test
```
