import { AcademicRecord } from './interfaces/academic-record.interface';
import { UniversitiesService } from './universities.service';
export declare class UniversitiesController {
    private readonly universitiesService;
    constructor(universitiesService: UniversitiesService);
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
    findAll(search?: string, universityId?: string, program?: string, status?: AcademicRecord['status'], minAverage?: string, maxAverage?: string): Promise<{
        totalRecords: number;
        totalUnfiltered: number;
        complete: boolean;
        unavailableUniversities: string[];
        filtersApplied: import("./universities.service").StudentFilters;
        records: AcademicRecord[];
    }>;
    findByDocument(document: string): Promise<{
        document: string;
        totalRecords: number;
        complete: boolean;
        unavailableUniversities: string[];
        records: AcademicRecord[];
    }>;
}
