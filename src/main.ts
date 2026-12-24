import { ConsoleLogger, INestApplication, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Environment, EnvironmentError } from './config/environment';
import { DependencyConnectionError } from './database';

async function bootstrap() {
  const logger = new ConsoleLogger('Bootstrap');
  let app: INestApplication | undefined;

  try {
    app = await NestFactory.create(AppModule, {
      abortOnError: false,
      logger: false,
    });
    app.useLogger(new ConsoleLogger());
    app.enableShutdownHooks();

    const config = app.get<ConfigService<Environment>>(ConfigService);
    const port = config.getOrThrow('PORT', { infer: true });
    await app.listen(port);

    logger.log(`Emit API running on port ${port}`);
  } catch (error) {
    Logger.overrideLogger(false);
    if (
      error instanceof EnvironmentError ||
      error instanceof DependencyConnectionError
    ) {
      logger.error(error.message);
    } else {
      logger.error(
        'Emit failed to start. Check that the configured PORT is available.',
      );
    }

    await app
      ?.close()
      .catch(() => logger.error('Emit failed to shut down cleanly.'));
    process.exit(1);
  }
}

void bootstrap();
