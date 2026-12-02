import {
  Controller,
  Get,
  Param,
  ParseFloatPipe,
  ParseIntPipe,
} from '@nestjs/common';
import { StudentsService } from './students.service';
import type {
  AcademicStats,
  EnrollmentValidation,
} from './students.service';
import type { student } from './interfaces/student.interface';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  findAll(): student[] {
    return this.studentsService.findAll();
  }

  @Get('active')
  findActive(): student[] {
    return this.studentsService.findActive();
  }

  @Get('graduated')
  findGraduated(): student[] {
    return this.studentsService.findGraduated();
  }

  @Get('stats')
  getAcademicStats(): AcademicStats {
    return this.studentsService.getAcademicStats();
  }

  @Get('semester/:semestre')
  findBySemester(
    @Param('semestre', ParseIntPipe) semestre: number,
  ): student[] {
    return this.studentsService.findBySemester(semestre);
  }

  @Get('career/:carrera')
  findByCareer(@Param('carrera') carrera: string): student[] {
    return this.studentsService.findByCareer(carrera);
  }

  @Get('min-average/:promedio')
  findByMinAverage(
    @Param('promedio', ParseFloatPipe) promedio: number,
  ): student[] {
    return this.studentsService.findByMinAverage(promedio);
  }

  @Get('document/:documento')
  findByDocument(@Param('documento') documento: string): student {
    return this.studentsService.findByDocument(documento);
  }

  @Get('validate/:matricula')
  validateEnrollment(
    @Param('matricula') matricula: string,
  ): EnrollmentValidation {
    return this.studentsService.validateEnrollment(matricula);
  }

  // Must remain after static and prefixed routes so `:id` does not shadow them.
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): student {
    return this.studentsService.findOne(id);
  }
}
