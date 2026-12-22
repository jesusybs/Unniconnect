import { Controller, Get, Param, Query } from '@nestjs/common';

import { AcademicRecord } from './interfaces/academic-record.interface';
import { UniversitiesService } from './universities.service';

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly universitiesService: UniversitiesService) {}

  @Get('health')
  getHealth() {
    return this.universitiesService.getHealth();
  }

  @Get('students')
  findAll(
    @Query('search') search?: string,
    @Query('universityId') universityId?: string,
    @Query('program') program?: string,
    @Query('status') status?: AcademicRecord['status'],
    @Query('minAverage') minAverage?: string,
    @Query('maxAverage') maxAverage?: string,
  ) {
    return this.universitiesService.findAll({
      search,
      universityId,
      program,
      status,
      minAverage: minAverage !== undefined && minAverage !== '' ? Number(minAverage) : undefined,
      maxAverage: maxAverage !== undefined && maxAverage !== '' ? Number(maxAverage) : undefined,
    });
  }

  @Get('students/:document')
  findByDocument(@Param('document') document: string) {
    return this.universitiesService.findByDocument(document);
  }
}
