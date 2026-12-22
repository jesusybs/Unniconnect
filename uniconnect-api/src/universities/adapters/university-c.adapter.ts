import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AcademicRecord } from '../interfaces/academic-record.interface';
import { UniversityProvider } from '../interfaces/university-provider.interface';

interface UniversityCStudent {
  est_code: string;
  number_identify: string;
  first_name: string;
  last_name: string;
  program: string;
  semester: number;
  final_score: number;
  status_code: 'VIGENTE' | 'SUSPENDIDO' | 'EGRESADO';
}

@Injectable()
export class UniversityCAdapter implements UniversityProvider {
  readonly universityId = 'UNI-C';
  readonly universityName = 'Universidad C (C# ASP.NET Core / EF Core)';

  constructor(private readonly config: ConfigService) {}

  async findAll(): Promise<AcademicRecord[]> {
    const baseUrl = this.config.getOrThrow<string>('UNIVERSITY_C_URL');

    const response = await fetch(`${baseUrl}/students`, {
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error('Error consultando listado de Universidad C');
    }

    const students = (await response.json()) as UniversityCStudent[];
    return students.map((student) => this.adapt(student));
  }

  async findByDocument(document: string): Promise<AcademicRecord[]> {
    const baseUrl = this.config.getOrThrow<string>('UNIVERSITY_C_URL');

    const response = await fetch(
      `${baseUrl}/students/ci/${encodeURIComponent(document)}`,
      { signal: AbortSignal.timeout(5000) },
    );

    if (!response.ok) {
      throw new Error('Error consultando Universidad C');
    }

    const students = (await response.json()) as UniversityCStudent[];
    return students.map((student) => this.adapt(student));
  }

  private adapt(student: UniversityCStudent): AcademicRecord {
    const statusMap: Record<UniversityCStudent['status_code'], AcademicRecord['status']> = {
      VIGENTE: 'ACTIVE',
      SUSPENDIDO: 'INACTIVE',
      EGRESADO: 'GRADUATED',
    };

    const status = statusMap[student.status_code];
    if (!status) {
      throw new Error('Estado académico desconocido en Universidad C');
    }

    const programMap: Record<string, string> = {
      'Ing. en Sistemas': 'Ingenieria de Sistemas',
      'Ing. Comercial': 'Ingenieria Comercial',
    };

    return {
      universityId: this.universityId,
      enrollmentId: student.est_code,
      document: student.number_identify,
      fullName: `${student.first_name} ${student.last_name}`,
      program: programMap[student.program] ?? student.program,
      semester: student.semester,
      academicYear: Math.ceil(student.semester / 2),
      average: Number(student.final_score),
      status,
    };
  }
}
