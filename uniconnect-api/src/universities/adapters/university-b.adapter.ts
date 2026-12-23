import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AcademicRecord } from '../interfaces/academic-record.interface';
import { UniversityProvider } from '../interfaces/university-provider.interface';

/** Estructura nativa (inglés snake_case, GPA 0-20, estado numérico) de Universidad B (Laravel). */
interface UniversityBStudent {
  student_code: string;
  identity_number: string;
  first_name: string;
  last_name: string;
  program: string;
  academic_level: number;
  gpa: number;
  academic_status: number;
}

/**
 * PATRÓN ADAPTER (Estructural):
 * Adapta las respuestas de Universidad B (Laravel / Eloquent) al modelo estándar AcademicRecord.
 */
@Injectable()
export class UniversityBAdapter implements UniversityProvider {
  readonly universityId = 'UNI-B';
  readonly universityName = 'Universidad B (Laravel / MySQL)';

  constructor(private readonly config: ConfigService) {}

  async findAll(): Promise<AcademicRecord[]> {
    const baseUrl = this.config.getOrThrow<string>('UNIVERSITY_B_URL');

    // Timeout de 5s para evitar fallos en cascada si Laravel no responde
    const response = await fetch(`${baseUrl}/students`, {
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error('Error consultando listado de Universidad B');
    }

    const students = (await response.json()) as UniversityBStudent[];
    return students.map((student) => this.adapt(student));
  }

  async findByDocument(document: string): Promise<AcademicRecord[]> {
    const baseUrl = this.config.getOrThrow<string>('UNIVERSITY_B_URL');

    const response = await fetch(
      `${baseUrl}/identity/${encodeURIComponent(document)}`,
      { signal: AbortSignal.timeout(5000) },
    );

    if (!response.ok) {
      throw new Error('Error consultando Universidad B');
    }

    const students = (await response.json()) as UniversityBStudent[];
    return students.map((student) => this.adapt(student));
  }

  /**
   * Transformaciones específicas de Universidad B:
   * - Convierte academic_status numérico (0, 1, 2) a enum estándar
   * - Traduce nombres de carreras de inglés a español
   * - Convierte escala GPA (0 a 20) a escala estándar (0 a 100) multiplicando por 5
   * - Como trabaja por años académicos, deja semester en null y asigna academicYear
   */
  private adapt(student: UniversityBStudent): AcademicRecord {
    const statusMap: Record<number, AcademicRecord['status']> = {
      0: 'INACTIVE',
      1: 'ACTIVE',
      2: 'GRADUATED',
    };

    const status = statusMap[student.academic_status];
    if (!status) {
      throw new Error('Estado académico desconocido en Universidad B');
    }

    const programMap: Record<string, string> = {
      'Systems Engineering': 'Ingenieria de Sistemas',
      'Business Administration': 'Administracion de Empresas',
      'Industrial Engineering': 'Ingenieria Industrial',
    };

    return {
      universityId: this.universityId,
      enrollmentId: student.student_code,
      document: student.identity_number,
      fullName: `${student.first_name} ${student.last_name}`,
      program: programMap[student.program] ?? student.program,
      semester: null,
      academicYear: student.academic_level,
      average: Number((student.gpa * 5).toFixed(2)),
      status,
    };
  }
}
