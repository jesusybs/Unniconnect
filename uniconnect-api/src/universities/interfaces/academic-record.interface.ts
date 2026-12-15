/**
 * Estados académicos normalizados en el centralizador UniConnect SCZ.
 */
export type AcademicStatus = 'ACTIVO' | 'INACTIVO' | 'GRADUADO';

/**
 * Identificadores de universidades integradas en UniConnect SCZ.
 */
export type UniversityCode = 'university-a' | 'university-b';

/**
 * Contrato consolidado (Target del patrón Adapter) que representa un registro
 * académico unificado independientemente del esquema origen de cada universidad.
 */
export interface AcademicRecord {
  university: UniversityCode;
  universityName: string;
  studentId: number;
  enrollmentCode: string;
  documentNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  career: string;
  semester: number;
  averageGrade: number;
  status: AcademicStatus;
}

/**
 * Contrato consolidado para validación de matrícula entre universidades.
 */
export interface EnrollmentValidationRecord {
  university: UniversityCode;
  enrollmentCode: string;
  status: AcademicStatus;
  isValid: boolean;
}
