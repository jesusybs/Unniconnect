import { ConfigService } from '@nestjs/config';
import { AcademicRecord } from '../interfaces/academic-record.interface';
import { UniversityProvider } from '../interfaces/university-provider.interface';
export declare class UniversityBAdapter implements UniversityProvider {
    private readonly config;
    readonly universityId = "UNI-B";
    readonly universityName = "Universidad B (Laravel / MySQL)";
    constructor(config: ConfigService);
    findAll(): Promise<AcademicRecord[]>;
    findByDocument(document: string): Promise<AcademicRecord[]>;
    private adapt;
}
