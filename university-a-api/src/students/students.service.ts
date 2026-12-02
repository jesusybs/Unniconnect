import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { STUDENTS } from './data/students.data';
import type { student } from './interfaces/student.interface';

export interface EnrollmentValidation {
  matricula: string;
  nombreCompleto: string;
  carrera: string;
  semestre: number;
  estado: student['estado'];
  valido: boolean;
}

export interface AcademicStats {
  totalEstudiantes: number;
  activos: number;
  inactivos: number;
  graduados: number;
  promedioGeneral: number;
  estudiantesPorCarrera: Record<string, number>;
}

@Injectable()
export class StudentsService {
  private readonly students: student[] = STUDENTS;

  private findByState(estado: student['estado']): student[] {
    return this.students.filter((item) => item.estado === estado);
  }

  private normalizeRequiredParam(value: string, fieldName: string): string {
    const trimmed = value.trim();
    if (!trimmed) {
      throw new BadRequestException(
        `El parámetro ${fieldName} no puede estar vacío`,
      );
    }
    return trimmed;
  }

  /** Retorna todos los estudiantes registrados. */
  findAll(): student[] {
    return this.students;
  }

  /** Retorna los estudiantes con estado ACTIVO. */
  findActive(): student[] {
    return this.findByState('ACTIVO');
  }

  /** Busca un estudiante por su número de documento. */
  findByDocument(documento: string): student {
    const normalized = this.normalizeRequiredParam(documento, 'documento');
    const found = this.students.find((item) => item.documento === normalized);
    if (!found) {
      throw new NotFoundException(
        `Estudiante con documento ${normalized} no encontrado`,
      );
    }
    return found;
  }

  /** Valida el estado de una matrícula universitaria. */
  validateEnrollment(matricula: string): EnrollmentValidation {
    const normalized = this.normalizeRequiredParam(matricula, 'matricula');
    const found = this.students.find((item) => item.matricula === normalized);
    if (!found) {
      throw new NotFoundException(
        `Estudiante con matrícula ${normalized} no encontrado`,
      );
    }

    return {
      matricula: found.matricula,
      nombreCompleto: `${found.nombres} ${found.apellidos}`,
      carrera: found.carrera,
      semestre: found.semestre,
      estado: found.estado,
      valido: found.estado === 'ACTIVO',
    };
  }

  /** Busca un estudiante por su identificador numérico. */
  findOne(id: number): student {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('El id debe ser un entero positivo');
    }

    const found = this.students.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Estudiante con id ${id} no encontrado`);
    }
    return found;
  }

  /** Busca estudiantes pertenecientes a un semestre específico (1 a 12). */
  findBySemester(semestre: number): student[] {
    if (!Number.isInteger(semestre) || semestre < 1 || semestre > 12) {
      throw new BadRequestException('El semestre debe estar entre 1 y 12');
    }
    return this.students.filter((item) => item.semestre === semestre);
  }

  /** Busca estudiantes por carrera (coincidencia parcial sin distinguir mayúsculas). */
  findByCareer(carrera: string): student[] {
    const query = this.normalizeRequiredParam(carrera, 'carrera').toLowerCase();
    return this.students.filter((item) =>
      item.carrera.toLowerCase().includes(query),
    );
  }

  /** Lista los estudiantes con estado GRADUADO. */
  findGraduated(): student[] {
    return this.findByState('GRADUADO');
  }

  /** Consulta estudiantes con promedio igual o superior al solicitado (0 a 100). */
  findByMinAverage(minPromedio: number): student[] {
    if (!Number.isFinite(minPromedio) || minPromedio < 0 || minPromedio > 100) {
      throw new BadRequestException(
        'El promedio mínimo debe estar entre 0 y 100',
      );
    }
    return this.students.filter((item) => item.promedio >= minPromedio);
  }

  /** Genera estadísticas académicas generales de la universidad. */
  getAcademicStats(): AcademicStats {
    const totalEstudiantes = this.students.length;
    const promedioGeneral =
      totalEstudiantes === 0
        ? 0
        : Number(
            (
              this.students.reduce((acc, item) => acc + item.promedio, 0) /
              totalEstudiantes
            ).toFixed(2),
          );

    const estudiantesPorCarrera = this.students.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item.carrera] = (acc[item.carrera] ?? 0) + 1;
        return acc;
      },
      {},
    );

    return {
      totalEstudiantes,
      activos: this.findByState('ACTIVO').length,
      inactivos: this.findByState('INACTIVO').length,
      graduados: this.findByState('GRADUADO').length,
      promedioGeneral,
      estudiantesPorCarrera,
    };
  }
}
