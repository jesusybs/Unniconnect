import { Module } from '@nestjs/common';
import {
  ConfigModule,
  ConfigService,
} from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StudentsModule } from './students/students.module';

dotenv.config();
const useMemoryStorage = process.env.STORAGE_DRIVER === 'memory';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ...(useMemoryStorage
      ? []
      : [
          TypeOrmModule.forRootAsync({
            inject: [ConfigService],

            useFactory: (config: ConfigService) => ({
              type: 'postgres',

              host: config.getOrThrow<string>('DB_HOST'),

              port: Number(
                config.getOrThrow<string>('DB_PORT'),
              ),
              username: config.getOrThrow<string>('DB_USERNAME'),

              password: config.getOrThrow<string>('DB_PASSWORD'),

              database: config.getOrThrow<string>('DB_DATABASE'),

              autoLoadEntities: true,
              synchronize:
                config.get<string>('DB_SYNCHRONIZE') === 'true', //synchronize
            }),
          }),
        ]),
    StudentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}


//Crear la entidad STUDENT
//STUDENTS.Entity.TS