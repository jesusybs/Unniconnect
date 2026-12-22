import { AcademicRecord } from './interfaces/academic-record.interface';
import type { UniversityProvider } from './interfaces/university-provider.interface';
export interface StudentFilters {
    search?: string;
    universityId?: string;
    program?: string;
    status?: AcademicRecord['status'];
    minAverage?: number;
    maxAverage?: number;
}
export declare class UniversitiesService {
    private readonly providers;
    constructor(providers: UniversityProvider[]);
    findAll(filters?: StudentFilters): Promise<{
        totalRecords: number;
        totalUnfiltered: number;
        complete: boolean;
        unavailableUniversities: string[];
        filtersApplied: StudentFilters;
        records: AcademicRecord[];
    }>;
    findByDocument(document: string): Promise<{
        document: string;
        totalRecords: number;
        complete: boolean;
        unavailableUniversities: string[];
        records: AcademicRecord[];
    }>;
    getHealth(): Promise<{
        status: string;
        activeUniversities: number;
        totalUniversities: number;
        sources: ({
            universityId: string;
            universityName: string;
            status: "UP";
            recordCount: number;
            latencyMs: number;
        } | {
            universityId: string;
            universityName: string;
            status: "DOWN";
            recordCount: number;
            latencyMs: null;
        })[];
    }>;
    private applyFilters;
}
