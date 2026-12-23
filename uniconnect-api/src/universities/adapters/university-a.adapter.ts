import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AcademicRecord } from '../interfaces/academic-record.interface';
import { UniversityProvider } from '../interfaces/university-provider.interface';

/** Estructura nativa (JSON en español) que devuelve Universidad A (NestJS / Postgres). */
interface UniversityAStudent {
  matricula: string;
  documento: string;
  nombres: string;
  apellidos: string;
  carrera: string;
  semestre: number;
  promedio: number;
  estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}

/**
 * PATRÓN ADAPTER (Estructural) + PATRÓN DECORATOR (@Injectable → Singleton en NestJS):
 * Adapta el formato propio de Universidad A al contrato estándar AcademicRecord.
 */
@Injectable()
export class UniversityAAdapter implements UniversityProvider {
  readonly universityId = 'UNI-A';
  readonly universityName = 'Universidad A (NestJS / PostgreSQL)';

  // Inyección de Dependencias: NestJS inyecta ConfigService para leer UNIVERSITY_A_URL del .env
  constructor(private readonly config: ConfigService) {}

  async findAll(): Promise<AcademicRecord[]> {
    const baseUrl = this.config.getOrThrow<string>('UNIVERSITY_A_URL');

    // PATRÓN TIMEOUT (Resiliencia): evita bloqueos si Universidad A tarda más de 5 segundos
    const response = await fetch(`${baseUrl}/students`, {
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error('Error consultando listado de Universidad A');
    }

    const students = (await response.json()) as UniversityAStudent[];
    return students.map((student) => this.adapt(student));
  }

  async findByDocument(document: string): Promise<AcademicRecord[]> {
    const baseUrl = this.config.getOrThrow<string>('UNIVERSITY_A_URL');

    const response = await fetch(
      `${baseUrl}/students/document/${encodeURIComponent(document)}`,
      { signal: AbortSignal.timeout(5000) },
    );

    if (!response.ok) {
      throw new Error('Error consultando Universidad A');
    }

    const students = (await response.json()) as UniversityAStudent[];
    return students.map((student) => this.adapt(student));
  }

  /**
   * Traduce los campos en español de Universidad A al modelo canónico AcademicRecord:
   * - Une nombres + apellidos en fullName
   * - Calcula academicYear desde semestre (Math.ceil(semestre / 2))
   * - Traduce estado ('ACTIVO'|'INACTIVO'|'GRADUADO') a ('ACTIVE'|'INACTIVE'|'GRADUATED')
   */
  private adapt(student: UniversityAStudent): AcademicRecord {
    const statusMap = {
      ACTIVO: 'ACTIVE',
      INACTIVO: 'INACTIVE',
      GRADUADO: 'GRADUATED',
    } as const;

    return {
      universityId: this.universityId,
      enrollmentId: student.matricula,
      document: student.documento,
      fullName: `${student.nombres} ${student.apellidos}`,
      program: student.carrera,
      semester: student.semestre,
      academicYear: Math.ceil(student.semestre / 2),
      average: student.promedio,
      status: statusMap[student.estado],
    };
  }
}
