import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StudentsModule } from '../students/students.module';
import { InternshipApplication } from './entities/internship-application.entity';
import { InternshipsController } from './internships.controller';
import { InternshipsService } from './internships.service';
import { INTERNSHIPS_REPOSITORY } from './repositories/internship.repository.interface';
import { TypeOrmInternshipsRepository } from './repositories/typeorm-internships.repository';

/**
 * Módulo de pasantías universitarias.
 * Reutiliza StudentsModule para validar los requisitos académicos del estudiante
 * e implementa el patrón Repository mediante el token INTERNSHIPS_REPOSITORY.
 */
@Module({
  imports: [
    // Registra la entidad InternshipApplication en TypeORM para este módulo
    TypeOrmModule.forFeature([InternshipApplication]),
    // Importa StudentsModule para poder inyectar StudentsService en InternshipsService
    StudentsModule,
  ],
  controllers: [InternshipsController],
  providers: [
    InternshipsService,
    {
      // Vincula la interfaz/token INTERNSHIPS_REPOSITORY con su implementación TypeORM
      provide: INTERNSHIPS_REPOSITORY,
      useClass: TypeOrmInternshipsRepository,
    },
  ],
})
export class InternshipsModule {}
