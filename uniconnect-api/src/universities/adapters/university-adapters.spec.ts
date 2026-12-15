import { ConfigService } from '@nestjs/config';

import { UniversityAAdapter } from './university-a.adapter';
import { UniversityBAdapter } from './university-b.adapter';

describe('University Adapters', () => {
  const configService = new ConfigService({
    UNIVERSITY_A_API_URL: 'http://localhost:3001/api',
    UNIVERSITY_B_API_URL: 'http://localhost:3002/api',
  });

  describe('UniversityAAdapter', () => {
    const adapter = new UniversityAAdapter(configService);

    it('transforms Universidad A Spanish schema to AcademicRecord', () => {
      const record = adapter.toAcademicRecord({
        id: 1,
        matricula: 'UNI-A-2026-001',
        documento: '8123456',
        nombres: 'Carlos',
        apellidos: 'Martinez',
        carrera: 'Derecho',
        semestre: 5,
        promedio: 70,
        estado: 'ACTIVO',
      });

      expect(record).toEqual({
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
      });
    });
  });

  describe('UniversityBAdapter', () => {
    const adapter = new UniversityBAdapter(configService);

    it('transforms Universidad B English schema, 0-20 GPA, and numeric status to AcademicRecord', () => {
      const record = adapter.toAcademicRecord({
        id: 1,
        student_code: 'UCB10',
        identity_number: '4545448SC',
        first_name: 'Jose',
        last_name: 'Martinez',
        program: 'System Engineering',
        academic_level: 3,
        gpa: 17,
        academic_status: 1,
      });

      expect(record).toEqual({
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
      });
    });

    it('maps academic_status 2 to INACTIVO and 3 to GRADUADO', () => {
      const inactive = adapter.toAcademicRecord({
        id: 2,
        student_code: 'UCB12',
        identity_number: '6723450SC',
        first_name: 'Luis',
        last_name: 'Fernandez',
        program: 'Business Administration',
        academic_level: 4,
        gpa: 13.5,
        academic_status: 2,
      });

      const graduated = adapter.toAcademicRecord({
        id: 3,
        student_code: 'UCB13',
        identity_number: '7834561SC',
        first_name: 'Ana',
        last_name: 'Torrico',
        program: 'Civil Engineering',
        academic_level: 10,
        gpa: 19.2,
        academic_status: 3,
      });

      expect(inactive.status).toBe('INACTIVO');
      expect(inactive.averageGrade).toBe(67.5);
      expect(graduated.status).toBe('GRADUADO');
      expect(graduated.averageGrade).toBe(96);
    });
  });
});
