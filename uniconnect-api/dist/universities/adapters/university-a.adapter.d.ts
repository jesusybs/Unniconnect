import { ConfigService } from '@nestjs/config';
import { AcademicRecord } from '../interfaces/academic-record.interface';
import { UniversityProvider } from '../interfaces/university-provider.interface';
export declare class UniversityAAdapter implements UniversityProvider {
    private readonly config;
    readonly universityId = "UAGRM";
    readonly universityName = "UAGRM (NestJS / PostgreSQL)";
    constructor(config: ConfigService);
    findAll(): Promise<AcademicRecord[]>;
    findByDocument(document: string): Promise<AcademicRecord[]>;
    private adapt;
}
