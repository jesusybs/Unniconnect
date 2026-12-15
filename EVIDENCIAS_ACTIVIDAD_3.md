# Evidencias — Actividad 3: Universidad B y Centralizador UniConnect (Patrón Adapter)

## 1. Arquitectura implementada según `CLASES.drawio`

| Servicio | Tecnología | Puerto | Base de datos | Nomenclatura |
| --- | --- | --- | --- | --- |
| **Universidad A** (`university-a-api`) | NestJS + TypeORM | `3001` | PostgreSQL (`5437`) | Español (`matricula`, `documento`, `nombres`, `apellidos`, `carrera`, `semestre`, `promedio` `0–100`, `estado`) |
| **Universidad B** (`university-b-api`) | Laravel + Eloquent | `3002` | MySQL (`3309`) | Inglés (`student_code`, `identity_number`, `first_name`, `last_name`, `program`, `academic_level`, `gpa` `0–20`, `academic_status` `1/2/3`) |
| **UniConnect Centralizador** (`uniconnect-api`) | NestJS (Patrón Adapter) | `3003` | — | Contrato consolidado [`academic-record.interface.ts`](uniconnect-api/src/universities/interfaces/academic-record.interface.ts) (`0–100`, `ACTIVO \| INACTIVO \| GRADUADO`) |

## 2. Patrón de Diseño Adapter

- **Target Interface**: [`UniversityProvider`](uniconnect-api/src/universities/interfaces/university-provider.interface.ts) (`getStudents`, `getActiveStudents`, `getStudentByDocument`, `validateEnrollment`).
- **Contrato consolidado**: [`AcademicRecord`](uniconnect-api/src/universities/interfaces/academic-record.interface.ts) y `EnrollmentValidationRecord`.
- **Adapters concretos**:
  - [`UniversityAAdapter`](uniconnect-api/src/universities/adapters/university-a.adapter.ts): adapta la respuesta en español (escala `0–100`) a `AcademicRecord`.
  - [`UniversityBAdapter`](uniconnect-api/src/universities/adapters/university-b.adapter.ts): adapta la respuesta en inglés de Laravel, convierte `gpa` de escala `0–20` a `0–100` (`(gpa / 20) * 100`) y mapea `academic_status` (`1 -> ACTIVO`, `2 -> INACTIVO`, `3 -> GRADUADO`).

## 3. Resultados de pruebas automatizadas

- **`university-a-api` (`npm test`)**: 2 suites, **11 / 11 pruebas pasaron**.
- **`university-b-api` (`php artisan test`)**: **9 / 9 pruebas pasaron** (22 aserciones).
- **`uniconnect-api` (`npm run build && npm test`)**: compilación exitosa, 2 suites, **6 / 6 pruebas pasaron**.

## 4. Evidencias de comunicación HTTP en vivo (Universidad B -> UniConnect Adapter)

### 4.1 Respuesta cruda de Universidad B (`GET http://127.0.0.1:3002/api/students`)

```json
[
  {
    "id": 1,
    "student_code": "UCB10",
    "identity_number": "4545448SC",
    "first_name": "Jose",
    "last_name": "Martinez",
    "program": "System Engineering",
    "academic_level": 3,
    "gpa": 17,
    "academic_status": 1
  }
]
```

### 4.2 Respuesta transformada por `UniversityBAdapter` (`GET http://127.0.0.1:3003/api/universities/university-b/students`)

```json
[
  {
    "university": "university-b",
    "universityName": "Universidad B",
    "studentId": 1,
    "enrollmentCode": "UCB10",
    "documentNumber": "4545448SC",
    "firstName": "Jose",
    "lastName": "Martinez",
    "fullName": "Jose Martinez",
    "career": "System Engineering",
    "semester": 3,
    "averageGrade": 85,
    "status": "ACTIVO"
  }
]
```

### 4.3 Validación de matrícula consolidada (`GET http://127.0.0.1:3003/api/universities/university-b/students/validate/UCB10`)

```json
{
  "university": "university-b",
  "enrollmentCode": "UCB10",
  "status": "ACTIVO",
  "isValid": true
}
```

### 4.4 Búsqueda por documento consolidada (`GET http://127.0.0.1:3003/api/universities/university-b/students/document/4545448SC`)

```json
{
  "university": "university-b",
  "universityName": "Universidad B",
  "studentId": 1,
  "enrollmentCode": "UCB10",
  "documentNumber": "4545448SC",
  "firstName": "Jose",
  "lastName": "Martinez",
  "fullName": "Jose Martinez",
  "career": "System Engineering",
  "semester": 3,
  "averageGrade": 85,
  "status": "ACTIVO"
}
```
