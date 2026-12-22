import { ConfigService } from '@nestjs/config';
import { AcademicRecord } from '../interfaces/academic-record.interface';
import { UniversityProvider } from '../interfaces/university-provider.interface';
export declare class UniversityCAdapter implements UniversityProvider {
    private readonly config;
    readonly universityId = "UNI-C";
    readonly universityName = "Universidad C (C# ASP.NET Core / EF Core)";
    constructor(config: ConfigService);
    findAll(): Promise<AcademicRecord[]>;
    findByDocument(document: string): Promise<AcademicRecord[]>;
    private adapt;
}
