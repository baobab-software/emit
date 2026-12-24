import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { Environment } from '../config/environment';
import { REDIS_CLIENT } from './redis.constants';
import { RedisService } from './redis.service';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService<Environment>) => {
        const redisUrl = configService.getOrThrow('REDIS_URL', { infer: true });
        return new Redis(redisUrl, {
          lazyConnect: true,
          connectTimeout: 5_000,
          commandTimeout: 5_000,

          retryStrategy(times) {
            if (times >= 3) {
              return null;
            }

            return Math.min(times * 500, 2_000);
          },
        });
      },
    },

    RedisService,
  ],
  exports: [REDIS_CLIENT, RedisService],
})
export class RedisModule {}
