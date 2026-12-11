import { Module } from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';

import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { StudentEntity } from './entities/student.entity';
import { STUDENTS_REPOSITORY } from './repositories/student.repository.interface';
import { TypeOrmStudentRepository } from './repositories/typeorm-students.repository';

@Module({
  imports: [
    // Registra la entidad StudentEntity para poder inyectar su repositorio TypeORM
    TypeOrmModule.forFeature([StudentEntity]),
  ],
  controllers: [StudentsController],
  providers: [
    StudentsService,
    {
      // Token de inyección que desacopla el servicio de la implementación concreta (Patrón Repository)
      provide: STUDENTS_REPOSITORY,
      useClass: TypeOrmStudentRepository,
    },
  ],
  // Exportamos StudentsService para que otros módulos (como internships) puedan reutilizarlo
  exports: [StudentsService],
})
export class StudentsModule {}
