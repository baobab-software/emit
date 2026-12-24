import { Module } from '@nestjs/common';
import { EnvironmentModule } from './config/config.module';
import { PrismaModule, RedisModule } from './database';
import { HealthModule } from './health/health.module';

@Module({
  imports: [EnvironmentModule, PrismaModule, RedisModule, HealthModule],
})
export class AppModule {}
