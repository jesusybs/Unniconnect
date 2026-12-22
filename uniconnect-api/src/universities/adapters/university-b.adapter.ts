import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AcademicRecord } from '../interfaces/academic-record.interface';
import { UniversityProvider } from '../interfaces/university-provider.interface';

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

@Injectable()
export class UniversityBAdapter implements UniversityProvider {
  readonly universityId = 'UNI-B';
  readonly universityName = 'Universidad B (Laravel / MySQL)';

  constructor(private readonly config: ConfigService) {}

  async findAll(): Promise<AcademicRecord[]> {
    const baseUrl = this.config.getOrThrow<string>('UNIVERSITY_B_URL');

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
