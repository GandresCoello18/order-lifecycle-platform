import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('payment-service');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT || 3004;
  
  await app.listen(port);
  logger.info(`Payment service is running on port ${port}`);
}

bootstrap();

