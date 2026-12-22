import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';

import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { StudentEntity } from './entities/student.entity';
import { STUDENTS_REPOSITORY } from './repositories/student.repository.interface';
import { TypeOrmStudentRepository } from './repositories/typeorm-students.repository';
import { MemoryStudentRepository } from './repositories/memory-students.repository';

dotenv.config();
const useMemoryStorage = process.env.STORAGE_DRIVER === 'memory';

@Module({
  imports: useMemoryStorage
    ? []
    : [TypeOrmModule.forFeature([StudentEntity])],

  controllers: [StudentsController],

  providers: [
    StudentsService,
    {
      provide: STUDENTS_REPOSITORY,
      useClass: useMemoryStorage
        ? MemoryStudentRepository
        : TypeOrmStudentRepository,
    },
  ],
})
export class StudentsModule {}
