import type { student } from './interfaces/student.interface';
export interface EnrollmentValidation {
    matricula: string;
    nombreCompleto: string;
    carrera: string;
    semestre: number;
    estado: student['estado'];
    valido: boolean;
}
export interface AcademicStats {
    totalEstudiantes: number;
    activos: number;
    inactivos: number;
    graduados: number;
    promedioGeneral: number;
    estudiantesPorCarrera: Record<string, number>;
}
export declare class StudentsService {
    private readonly students;
    private findByState;
    private normalizeRequiredParam;
    findAll(): student[];
    findActive(): student[];
    findByDocument(documento: string): student;
    validateEnrollment(matricula: string): EnrollmentValidation;
    findOne(id: number): student;
    findBySemester(semestre: number): student[];
    findByCareer(carrera: string): student[];
    findGraduated(): student[];
    findByMinAverage(minPromedio: number): student[];
    getAcademicStats(): AcademicStats;
}
