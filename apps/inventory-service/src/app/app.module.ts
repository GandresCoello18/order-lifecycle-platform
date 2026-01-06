import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { InventoryProcessor } from './processors/inventory.processor';
import { EventPublisher } from './event-publisher.service';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    BullModule.registerQueue({ name: 'inventory' }, { name: 'order' }),
  ],
  providers: [InventoryProcessor, EventPublisher],
})
export class AppModule {}

