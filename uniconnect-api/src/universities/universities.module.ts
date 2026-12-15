import { Module } from '@nestjs/common';

import { UniversityAAdapter } from './adapters/university-a.adapter';
import { UniversityBAdapter } from './adapters/university-b.adapter';
import { UNIVERSITY_PROVIDERS } from './interfaces/university-provider.interface';
import { UniversitiesController } from './universities.controller';
import { UniversitiesService } from './universities.service';

@Module({
  controllers: [UniversitiesController],
  providers: [
    UniversityAAdapter,
    UniversityBAdapter,
    {
      provide: UNIVERSITY_PROVIDERS,
      inject: [UniversityAAdapter, UniversityBAdapter],
      useFactory: (
        universityA: UniversityAAdapter,
        universityB: UniversityBAdapter,
      ) => [universityA, universityB],
    },
    UniversitiesService,
  ],
  exports: [UniversitiesService],
})
export class UniversitiesModule {}
