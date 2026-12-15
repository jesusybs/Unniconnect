import type {
  AcademicRecord,
  EnrollmentValidationRecord,
  UniversityCode,
} from './academic-record.interface';

export const UNIVERSITY_PROVIDERS = Symbol('UNIVERSITY_PROVIDERS');

/**
 * Contrato común (Target Interface) que todo Adapter universitario debe implementar
 * para comunicarse con el centralizador UniConnect SCZ.
 */
export interface UniversityProvider {
  readonly universityCode: UniversityCode;
  readonly universityName: string;

  getStudents(): Promise<AcademicRecord[]>;
  getActiveStudents(): Promise<AcademicRecord[]>;
  getStudentByDocument(documentNumber: string): Promise<AcademicRecord[]>;
  validateEnrollment(enrollmentCode: string): Promise<EnrollmentValidationRecord>;
}
