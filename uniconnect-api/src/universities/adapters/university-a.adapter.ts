import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type {
  AcademicRecord,
  AcademicStatus,
  EnrollmentValidationRecord,
} from '../interfaces/academic-record.interface';
import type { UniversityProvider } from '../interfaces/university-provider.interface';
import { fetchUniversityJson } from './http-adapter.helper';

export interface UniversityAStudentRaw {
  id: number;
  matricula: string;
  documento: string;
  nombres: string;
  apellidos: string;
  carrera: string;
  semestre: number;
  promedio: number;
  estado: AcademicStatus;
}

interface UniversityAValidationRaw {
  matricula: string;
  estado: AcademicStatus;
  valido: boolean;
}

/**
 * Adapter para Universidad A (NestJS + PostgreSQL, nomenclatura en español, escala 0-100).
 * Traduce las respuestas HTTP de Universidad A al contrato consolidado AcademicRecord.
 */
@Injectable()
export class UniversityAAdapter implements UniversityProvider {
  readonly universityCode = 'university-a' as const;
  readonly universityName = 'Universidad A';
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl =
      this.configService.get<string>('UNIVERSITY_A_API_URL') ??
      'http://localhost:3001/api';
  }

  async getStudents(): Promise<AcademicRecord[]> {
    const rawList = await fetchUniversityJson<UniversityAStudentRaw[]>(
      `${this.baseUrl}/students`,
      this.universityName,
    );
    return rawList.map((raw) => this.toAcademicRecord(raw));
  }

  async getActiveStudents(): Promise<AcademicRecord[]> {
    const rawList = await fetchUniversityJson<UniversityAStudentRaw[]>(
      `${this.baseUrl}/students/active`,
      this.universityName,
    );
    return rawList.map((raw) => this.toAcademicRecord(raw));
  }

  async getStudentByDocument(documentNumber: string): Promise<AcademicRecord[]> {
    const raw = await fetchUniversityJson<
      UniversityAStudentRaw | UniversityAStudentRaw[]
    >(
      `${this.baseUrl}/students/document/${encodeURIComponent(documentNumber)}`,
      this.universityName,
    );

    const list = Array.isArray(raw) ? raw : [raw];
    return list.map((item) => this.toAcademicRecord(item));
  }

  async validateEnrollment(
    enrollmentCode: string,
  ): Promise<EnrollmentValidationRecord> {
    const raw = await fetchUniversityJson<UniversityAValidationRaw>(
      `${this.baseUrl}/students/validate/${encodeURIComponent(enrollmentCode)}`,
      this.universityName,
    );

    return {
      university: this.universityCode,
      enrollmentCode: raw.matricula,
      status: raw.estado,
      isValid: raw.valido,
    };
  }

  toAcademicRecord(raw: UniversityAStudentRaw): AcademicRecord {
    return {
      university: this.universityCode,
      universityName: this.universityName,
      studentId: raw.id,
      enrollmentCode: raw.matricula,
      documentNumber: raw.documento,
      firstName: raw.nombres,
      lastName: raw.apellidos,
      fullName: `${raw.nombres} ${raw.apellidos}`.trim(),
      career: raw.carrera,
      semester: raw.semestre,
      averageGrade: Number(Number(raw.promedio).toFixed(2)),
      status: raw.estado,
    };
  }
}
