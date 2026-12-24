import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import Redis from 'ioredis';
import { DependencyConnectionError } from './dependency-connection.error';
import { REDIS_CLIENT } from './redis.constants';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {
    this.redis.on('error', () => {
      this.logger.warn(
        'Redis connection error. Check REDIS_URL and service availability.',
      );
    });
  }

  async onModuleInit() {
    this.logger.log('Connecting to Redis...');

    try {
      await this.redis.connect();

      const response = await this.redis.ping();

      if (response !== 'PONG') {
        throw new Error('Unexpected Redis response from Redis ping');
      }

      this.logger.log('Redis connected');
    } catch {
      this.redis.disconnect();
      throw new DependencyConnectionError('Redis');
    }
  }

  async onModuleDestroy() {
    try {
      if (this.redis.status === 'ready') {
        await this.redis.quit();
      }
    } catch {
      this.logger.warn('Redis did not acknowledge shutdown');
    } finally {
      this.redis.disconnect();
    }
  }

  get client(): Redis {
    return this.redis;
  }
}
