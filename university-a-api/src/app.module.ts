import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InternshipsModule } from './internships/internships.module';
import { StudentsModule } from './students/students.module';

@Module({
  imports: [
    // Carga las variables de entorno (.env) de forma global para toda la aplicación
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Configura la conexión asíncrona a PostgreSQL usando TypeORM y ConfigService
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.getOrThrow<string>('DB_HOST'),
        port: Number(config.getOrThrow<string>('DB_PORT')),
        username: config.getOrThrow<string>('DB_USERNAME'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.getOrThrow<string>('DB_DATABASE'),
        // Carga automáticamente todas las entidades registradas en cada módulo
        autoLoadEntities: true,
        // Sincroniza las tablas con las entidades (solo recomendado en desarrollo)
        synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true',
      }),
    }),
    // Módulos de dominio de la API de Universidad A
    StudentsModule,
    InternshipsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
