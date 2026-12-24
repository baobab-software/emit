import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { Environment } from '../config/environment';
import { DependencyConnectionError } from './dependency-connection.error';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(configService: ConfigService<Environment>) {
    const connectionString = configService.getOrThrow('DATABASE_URL', {
      infer: true,
    });

    const adapter = new PrismaPg({
      connectionString,
      connectionTimeoutMillis: 5_000,
    });

    super({ adapter });
  }

  async onModuleInit() {
    this.logger.log('Connecting to PostgreSQL...');

    try {
      await this.$connect();

      await this.$queryRaw`SELECT 1`;

      this.logger.log('PostgreSQL connected');
    } catch {
      throw new DependencyConnectionError('PostgreSQL');
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
    } catch {
      this.logger.warn('PostgreSQL did not disconnect cleanly');
    }
  }
}
