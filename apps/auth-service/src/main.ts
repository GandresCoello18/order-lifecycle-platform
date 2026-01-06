import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('auth-service');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT || 3001;
  
  await app.listen(port);
  logger.info(`Auth service is running on port ${port}`);
}

bootstrap();

