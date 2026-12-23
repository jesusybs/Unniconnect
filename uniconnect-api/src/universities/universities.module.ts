import { Module } from '@nestjs/common';

import { UniversitiesController } from './universities.controller';
import { UniversitiesService } from './universities.service';
import { UniversityAAdapter } from './adapters/university-a.adapter';
import { UniversityBAdapter } from './adapters/university-b.adapter';
import { UniversityCAdapter } from './adapters/university-c.adapter';
import { UNIVERSITY_PROVIDERS } from './interfaces/university-provider.interface';

/**
 * CONTENEDOR DE INYECCIÓN DE DEPENDENCIAS (IoC) + PATRÓN FACTORY + SINGLETON:
 * - Cada provider registrado es instanciado por NestJS como Singleton por defecto.
 * - `useFactory` actúa como fábrica (Factory) que ensambla los 3 adaptadores
 *   bajo el token `UNIVERSITY_PROVIDERS`.
 * - PRINCIPIO OCP: si mañana se agrega una Universidad D, solo se registra su Adapter aquí.
 */
@Module({
  controllers: [UniversitiesController],
  providers: [
    UniversitiesService,
    UniversityAAdapter,
    UniversityBAdapter,
    UniversityCAdapter,
    {
      provide: UNIVERSITY_PROVIDERS,
      useFactory: (
        universityA: UniversityAAdapter,
        universityB: UniversityBAdapter,
        universityC: UniversityCAdapter,
      ) => [universityA, universityB, universityC],
      inject: [UniversityAAdapter, UniversityBAdapter, UniversityCAdapter],
    },
  ],
})
export class UniversitiesModule {}
