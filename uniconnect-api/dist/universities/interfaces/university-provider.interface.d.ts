import { AcademicRecord } from './academic-record.interface';
export declare const UNIVERSITY_PROVIDERS: unique symbol;
export interface UniversityProvider {
    readonly universityId: string;
    readonly universityName: string;
    findAll(): Promise<AcademicRecord[]>;
    findByDocument(document: string): Promise<AcademicRecord[]>;
}
