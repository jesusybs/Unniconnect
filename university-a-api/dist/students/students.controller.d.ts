import { StudentsService } from './students.service';
import type { AcademicStats, EnrollmentValidation } from './students.service';
import type { student } from './interfaces/student.interface';
export declare class StudentsController {
    private readonly studentsService;
    constructor(studentsService: StudentsService);
    findAll(): student[];
    findActive(): student[];
    findGraduated(): student[];
    getAcademicStats(): AcademicStats;
    findBySemester(semestre: number): student[];
    findByCareer(carrera: string): student[];
    findByMinAverage(promedio: number): student[];
    findByDocument(documento: string): student;
    validateEnrollment(matricula: string): EnrollmentValidation;
    findOne(id: number): student;
}
