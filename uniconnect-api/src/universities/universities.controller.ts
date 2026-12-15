import { Controller, Get, Param } from '@nestjs/common';

import { UniversitiesService } from './universities.service';

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly universitiesService: UniversitiesService) {}

  @Get('students')
  getAllStudents() {
    return this.universitiesService.getAllStudents();
  }

  @Get('students/active')
  getAllActiveStudents() {
    return this.universitiesService.getAllActiveStudents();
  }

  @Get(':university/students')
  getStudentsByUniversity(@Param('university') university: string) {
    return this.universitiesService.getStudentsByUniversity(university);
  }

  @Get(':university/students/active')
  getActiveStudentsByUniversity(@Param('university') university: string) {
    return this.universitiesService.getActiveStudentsByUniversity(university);
  }

  @Get(':university/students/document/:document')
  getStudentByDocument(
    @Param('university') university: string,
    @Param('document') document: string,
  ) {
    return this.universitiesService.getStudentByDocument(university, document);
  }

  @Get(':university/students/validate/:code')
  validateEnrollment(
    @Param('university') university: string,
    @Param('code') code: string,
  ) {
    return this.universitiesService.validateEnrollment(university, code);
  }
}
