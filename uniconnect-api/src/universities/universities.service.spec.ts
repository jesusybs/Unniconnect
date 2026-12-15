import { BadRequestException } from '@nestjs/common';

import type { AcademicRecord } from './interfaces/academic-record.interface';
import type { UniversityProvider } from './interfaces/university-provider.interface';
import { UniversitiesService } from './universities.service';

describe('UniversitiesService', () => {
  const sampleA: AcademicRecord = {
    university: 'university-a',
    universityName: 'Universidad A',
    studentId: 1,
    enrollmentCode: 'UNI-A-2026-001',
    documentNumber: '8123456',
    firstName: 'Carlos',
    lastName: 'Martinez',
    fullName: 'Carlos Martinez',
    career: 'Derecho',
    semester: 5,
    averageGrade: 70,
    status: 'ACTIVO',
  };

  const sampleB: AcademicRecord = {
    university: 'university-b',
    universityName: 'Universidad B',
    studentId: 1,
    enrollmentCode: 'UCB10',
    documentNumber: '4545448SC',
    firstName: 'Jose',
    lastName: 'Martinez',
    fullName: 'Jose Martinez',
    career: 'System Engineering',
    semester: 3,
    averageGrade: 85,
    status: 'ACTIVO',
  };

  const mockProviderA: UniversityProvider = {
    universityCode: 'university-a',
    universityName: 'Universidad A',
    getStudents: jest.fn().mockResolvedValue([sampleA]),
    getActiveStudents: jest.fn().mockResolvedValue([sampleA]),
    getStudentByDocument: jest.fn().mockResolvedValue([sampleA]),
    validateEnrollment: jest.fn().mockResolvedValue({
      university: 'university-a',
      enrollmentCode: 'UNI-A-2026-001',
      status: 'ACTIVO',
      isValid: true,
    }),
  };

  const mockProviderB: UniversityProvider = {
    universityCode: 'university-b',
    universityName: 'Universidad B',
    getStudents: jest.fn().mockResolvedValue([sampleB]),
    getActiveStudents: jest.fn().mockResolvedValue([sampleB]),
    getStudentByDocument: jest.fn().mockResolvedValue([sampleB]),
    validateEnrollment: jest.fn().mockResolvedValue({
      university: 'university-b',
      enrollmentCode: 'UCB10',
      status: 'ACTIVO',
      isValid: true,
    }),
  };

  const service = new UniversitiesService([mockProviderA, mockProviderB]);

  it('consolidates students from all university adapters', async () => {
    const result = await service.getAllStudents();
    expect(result).toHaveLength(2);
    expect(result[0].university).toBe('university-a');
    expect(result[1].university).toBe('university-b');
  });

  it('routes university-specific queries using aliases', async () => {
    const result = await service.getStudentsByUniversity('b');
    expect(result).toEqual([sampleB]);
  });

  it('throws BadRequestException for unsupported university codes', () => {
    expect(() => service.getStudentsByUniversity('university-z')).toThrow(
      BadRequestException,
    );
  });
});
