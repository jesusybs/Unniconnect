import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type {
  AcademicRecord,
  AcademicStatus,
  EnrollmentValidationRecord,
} from '../interfaces/academic-record.interface';
import type { UniversityProvider } from '../interfaces/university-provider.interface';
import { fetchUniversityJson } from './http-adapter.helper';

export interface UniversityBStudentRaw {
  id: number;
  student_code: string;
  identity_number: string;
  first_name: string;
  last_name: string;
  program: string;
  academic_level: number;
  gpa: number;
  academic_status: number;
}

interface UniversityBValidationRaw {
  student_code: string;
  academic_status: number;
  is_valid: boolean;
}

const UNIVERSITY_B_STATUS_MAP: Record<number, AcademicStatus> = {
  1: 'ACTIVO',
  2: 'INACTIVO',
  3: 'GRADUADO',
};

/**
 * Adapter para Universidad B (Laravel + MySQL, nomenclatura en inglés, GPA 0-20).
 * Traduce los campos en inglés, escala GPA 0-20 -> 0-100 y estado numérico
 * al contrato consolidado AcademicRecord.
 */
@Injectable()
export class UniversityBAdapter implements UniversityProvider {
  readonly universityCode = 'university-b' as const;
  readonly universityName = 'Universidad B';
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl =
      this.configService.get<string>('UNIVERSITY_B_API_URL') ??
      'http://localhost:3002/api';
  }

  async getStudents(): Promise<AcademicRecord[]> {
    const rawList = await fetchUniversityJson<UniversityBStudentRaw[]>(
      `${this.baseUrl}/students`,
      this.universityName,
    );
    return rawList.map((raw) => this.toAcademicRecord(raw));
  }

  async getActiveStudents(): Promise<AcademicRecord[]> {
    const rawList = await fetchUniversityJson<UniversityBStudentRaw[]>(
      `${this.baseUrl}/students/active`,
      this.universityName,
    );
    return rawList.map((raw) => this.toAcademicRecord(raw));
  }

  async getStudentByDocument(documentNumber: string): Promise<AcademicRecord[]> {
    const raw = await fetchUniversityJson<
      UniversityBStudentRaw | UniversityBStudentRaw[]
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
    const raw = await fetchUniversityJson<UniversityBValidationRaw>(
      `${this.baseUrl}/students/validate/${encodeURIComponent(enrollmentCode)}`,
      this.universityName,
    );

    return {
      university: this.universityCode,
      enrollmentCode: raw.student_code,
      status: this.mapStatus(raw.academic_status),
      isValid: raw.is_valid,
    };
  }

  toAcademicRecord(raw: UniversityBStudentRaw): AcademicRecord {
    // Escala de Universidad B es 0-20; el contrato consolidado usa 0-100.
    const normalizedGrade = Number(((Number(raw.gpa) / 20) * 100).toFixed(2));

    return {
      university: this.universityCode,
      universityName: this.universityName,
      studentId: raw.id,
      enrollmentCode: raw.student_code,
      documentNumber: raw.identity_number,
      firstName: raw.first_name,
      lastName: raw.last_name,
      fullName: `${raw.first_name} ${raw.last_name}`.trim(),
      career: raw.program,
      semester: raw.academic_level,
      averageGrade: normalizedGrade,
      status: this.mapStatus(raw.academic_status),
    };
  }

  private mapStatus(statusCode: number): AcademicStatus {
    return UNIVERSITY_B_STATUS_MAP[statusCode] ?? 'INACTIVO';
  }
}
