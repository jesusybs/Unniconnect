# UniConnect SCZ — Centralizador Académico Multi-Universidad (Etapa 1)

**Asignatura:** Programación IV — Universidad Privada Domingo Savio (UPDS)  
**Estudiante:** Grupo 7 — Jesús Yailzon Benegas Seas  
**Objetivo:** Consolidar información académica de tres universidades autónomas con tecnologías, bases de datos y contratos heterogéneos aplicando patrones de diseño (**Adapter**, **Repository**, **Factory**, **Singleton**) y principios **SOLID** (**SRP**, **OCP**, **DIP**).

---

## Arquitectura del Ecosistema

| Servicio | Carpeta | Tecnología / ORM | Puerto | Prefijo API |
| :--- | :--- | :--- | :---: | :--- |
| **Universidad A** | `university-a-api/` | NestJS + TypeScript + TypeORM (PostgreSQL / Memory Repo) | `3001` | `/api/students` |
| **Universidad B** | `university-b-api/` | Laravel 12 (PHP) + Eloquent (MySQL / SQLite) | `3002` | `/api/academic` |
| **Universidad C** | `university-c-api/` | C# ASP.NET Core 8 + Entity Framework Core 8 (SQLite) | `3003` | `/api/upds/students` |
| **UniConnect Centralizador** | `uniconnect-api/` | NestJS + TypeScript (Patrón Adapter + `Promise.allSettled`) | `3000` | `/api/universities` |
| **Interfaz Web** | `uniconnect-web/` | HTML5 / CSS3 / JS SPA (Etapa 1 + Etapa 2) | `5173` | `http://127.0.0.1:5173` |

---

## Requisitos Previos

- **Node.js** >= 20 (`node -v`)
- **PHP** >= 8.2 con `pdo_sqlite` / `pdo_mysql` (ej. XAMPP `C:\xampp\php\php.exe`)
- **.NET SDK** >= 8.0 (`dotnet --version`)
- *(Opcional)* **Docker Desktop** para levantar PostgreSQL (`:5437`) y MySQL (`:3309`) con `docker compose up -d`.

---

## Instalación y Ejecución Paso a Paso

### 1. Universidad A (`:3001`)
```bash
cd university-a-api
npm install
npm run build
# En .env: STORAGE_DRIVER=memory (sin Docker) o STORAGE_DRIVER=postgres (con Docker)
npm run start:prod
```

### 2. Universidad B (`:3002`)
```bash
cd university-b-api
composer install
php artisan key:generate
php artisan migrate --force
php artisan db:seed --class=StudentSeeder --force
php artisan serve --host=127.0.0.1 --port=3002
```

### 3. Universidad C (`:3003`)
```bash
cd university-c-api
dotnet build
dotnet run
```
*(La base SQLite `university_c.db` se crea y siembra automáticamente al iniciar).*

### 4. UniConnect Centralizador (`:3000`)
```bash
cd uniconnect-api
npm install
npm run build
npm run start:prod
```

### 5. Interfaz Web Funcional (`:5173`)
```bash
cd uniconnect-web
npm start
```
Abrir en el navegador: **http://127.0.0.1:5173**

---

## Endpoints Principales del Centralizador (`uniconnect-api`)

- `GET /api/universities/health` — Estado de conectividad y latencia de UNI-A, UNI-B y UNI-C.
- `GET /api/universities/students` — Listado consolidado con filtros opcionales: `?search=&universityId=&program=&status=&minAverage=&maxAverage=`.
- `GET /api/universities/students/:document` — Historial consolidado por documento (ej. `EST-001` consolida registros de A, B y C).
