import { Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';

import { RedisService } from '../../database';

@Injectable()
export class RedisHealthIndicator {
  constructor(
    private readonly healthIndicatorService: HealthIndicatorService,
    private readonly redisService: RedisService,
  ) {}

  isHealthy(key: string) {
    return this.healthIndicatorService
      .check(key)
      .attempt(async () => {
        try {
          if ((await this.redisService.client.ping()) !== 'PONG') {
            throw new Error();
          }
        } catch {
          throw new Error('Redis health check failed');
        }

        return { type: 'redis' };
      })
      .withTimeout(1_500);
  }
}
