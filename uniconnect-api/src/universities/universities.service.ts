import { BadRequestException, Inject, Injectable } from '@nestjs/common';

import type {
  AcademicRecord,
  EnrollmentValidationRecord,
} from './interfaces/academic-record.interface';
import {
  UNIVERSITY_PROVIDERS,
  type UniversityProvider,
} from './interfaces/university-provider.interface';

/**
 * Servicio centralizador de UniConnect SCZ.
 * Orquesta los adapters universitarios a través del contrato UniversityProvider.
 */
@Injectable()
export class UniversitiesService {
  constructor(
    @Inject(UNIVERSITY_PROVIDERS)
    private readonly providers: UniversityProvider[],
  ) {}

  async getAllStudents(): Promise<AcademicRecord[]> {
    const results = await Promise.all(
      this.providers.map((provider) => provider.getStudents()),
    );
    return results.flat();
  }

  async getAllActiveStudents(): Promise<AcademicRecord[]> {
    const results = await Promise.all(
      this.providers.map((provider) => provider.getActiveStudents()),
    );
    return results.flat();
  }

  getStudentsByUniversity(university: string): Promise<AcademicRecord[]> {
    return this.resolveProvider(university).getStudents();
  }

  getActiveStudentsByUniversity(university: string): Promise<AcademicRecord[]> {
    return this.resolveProvider(university).getActiveStudents();
  }

  getStudentByDocument(
    university: string,
    documentNumber: string,
  ): Promise<AcademicRecord[]> {
    return this.resolveProvider(university).getStudentByDocument(documentNumber);
  }

  validateEnrollment(
    university: string,
    enrollmentCode: string,
  ): Promise<EnrollmentValidationRecord> {
    return this.resolveProvider(university).validateEnrollment(enrollmentCode);
  }

  private resolveProvider(university: string): UniversityProvider {
    const normalized = university.trim().toLowerCase();
    const aliases: Record<string, string> = {
      a: 'university-a',
      'university-a': 'university-a',
      b: 'university-b',
      'university-b': 'university-b',
    };

    const targetCode = aliases[normalized] ?? normalized;
    const provider = this.providers.find(
      (item) => item.universityCode === targetCode,
    );

    if (!provider) {
      throw new BadRequestException(
        `Universidad no soportada: ${university}. Valores válidos: university-a, university-b`,
      );
    }

    return provider;
  }
}
