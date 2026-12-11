import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { STUDENTS_REPOSITORY } from './repositories/student.repository.interface';
import type { StudentsRepository } from './repositories/student.repository.interface';

/**
 * Servicio con la lógica de negocio para consultar y validar estudiantes.
 * Depende de la interfaz StudentsRepository (no directamente de TypeORM) aplicando DIP (SOLID).
 */
@Injectable()
export class StudentsService {
  constructor(
    @Inject(STUDENTS_REPOSITORY)
    private readonly repository: StudentsRepository,
  ) {}

  // Retorna todos los estudiantes registrados
  FindAll() {
    return this.repository.findAll();
  }

  // Busca un estudiante por su ID; lanza 404 si no existe
  async FindById(id: number) {
    const student = await this.repository.findById(id);
    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return student;
  }

  // Busca estudiantes por número de documento
  FindByDocument(documento: string) {
    return this.repository.findByDocument(documento);
  }

  // Lista únicamente los estudiantes con estado ACTIVO
  FindActive() {
    return this.repository.findActive();
  }

  // Busca un estudiante por su matrícula (retorna null si no existe); reutilizado por otros módulos
  findByEnrollment(matricula: string) {
    return this.repository.findByEnrollment(matricula);
  }

  // Verifica si una matrícula existe y si el estudiante está ACTIVO
  async validateEnrollment(matricula: string) {
    const student = await this.repository.findByEnrollment(matricula);
    if (!student) {
      throw new NotFoundException('Matrícula no encontrada');
    }
    return {
      matricula: student.matricula,
      estado: student.estado,
      valido: student.estado === 'ACTIVO',
    };
  }
}