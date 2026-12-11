import {
  Controller, // Define un controlador HTTP
  Get, // Define una ruta para solicitudes GET
  Param, // Obtiene los parámetros de la URL
  ParseIntPipe, // Valida y convierte parámetros a números enteros
} from '@nestjs/common';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(
    // Inyecta el servicio de estudiantes para delegar la lógica de negocio
    private readonly studentsService: StudentsService,
  ) {}

  // GET /api/students -> Lista todos los estudiantes
  @Get()
  findAll() {
    return this.studentsService.FindAll();
  }

  // GET /api/students/active -> Lista estudiantes con estado ACTIVO
  @Get('active')
  findActive() {
    return this.studentsService.FindActive();
  }

  // GET /api/students/document/:documento -> Busca por documento de identidad
  @Get('document/:documento')
  findByDocument(@Param('documento') documento: string) {
    return this.studentsService.FindByDocument(documento);
  }

  // GET /api/students/validate/:matricula -> Verifica si la matrícula existe y está activa
  @Get('validate/:matricula')
  ValidateEnrollment(@Param('matricula') matricula: string) {
    return this.studentsService.validateEnrollment(matricula);
  }

  // GET /api/students/:id -> Busca un estudiante por su ID numérico
  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.FindById(id);
  }
}
