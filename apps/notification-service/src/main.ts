import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('notification-service');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT || 3005;
  
  await app.listen(port);
  logger.info(`Notification service is running on port ${port}`);
}

bootstrap();

