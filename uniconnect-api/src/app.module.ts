import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { UniversitiesModule } from './universities/universities.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    UniversitiesModule,
  ],
})
export class AppModule {}
