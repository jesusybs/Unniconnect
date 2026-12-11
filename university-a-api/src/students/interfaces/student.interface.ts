/**
 * Contrato que representa la estructura de un estudiante en el dominio de Universidad A.
 */
export interface Student {
  id: number;
  matricula: string;
  documento: string;
  nombres: string;
  apellidos: string;
  carrera: string;
  semestre: number;
  promedio: number;
  estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}
