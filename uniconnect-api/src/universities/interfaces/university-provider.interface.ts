import { AcademicRecord } from './academic-record.interface';

export const UNIVERSITY_PROVIDERS = Symbol('UNIVERSITY_PROVIDERS');

export interface UniversityProvider {
  readonly universityId: string;
  readonly universityName: string;

  findAll(): Promise<AcademicRecord[]>;

  findByDocument(document: string): Promise<AcademicRecord[]>;
}
