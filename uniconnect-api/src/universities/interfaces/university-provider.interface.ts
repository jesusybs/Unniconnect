import { AcademicRecord } from './academic-record.interface';

/**
 * TOKEN DE INYECCIÓN (NestJS + TypeScript):
 * En TypeScript, las interfaces desaparecen al compilar a JavaScript.
 * Usamos Symbol() para crear un identificador único en tiempo de ejecución
 * que permite a NestJS inyectar la lista de adaptadores con @Inject(UNIVERSITY_PROVIDERS).
 */
export const UNIVERSITY_PROVIDERS = Symbol('UNIVERSITY_PROVIDERS');

/**
 * PATRÓN ADAPTER (Interfaz Target) + PRINCIPIO DIP (Inversión de Dependencias):
 * Define el contrato común que deben cumplir TODAS las universidades integradas.
 * UniversitiesService depende de esta abstracción y nunca de clases concretas
 * (ni de NestJS, Laravel o C#).
 */
export interface UniversityProvider {
  readonly universityId: string;
  readonly universityName: string;

  /** Obtiene y normaliza todos los estudiantes de esta universidad. */
  findAll(): Promise<AcademicRecord[]>;

  /** Busca y normaliza los registros de un estudiante por documento/CI. */
  findByDocument(document: string): Promise<AcademicRecord[]>;
}
