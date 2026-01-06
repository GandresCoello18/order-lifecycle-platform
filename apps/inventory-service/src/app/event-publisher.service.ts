import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  InventoryReservedEvent,
  InventoryReservationFailedEvent,
} from '@order-lifecycle-platform/event-contracts';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('inventory-service');

@Injectable()
export class EventPublisher {
  constructor(@InjectQueue('order') private orderQueue: Queue) {}

  async publishInventoryReserved(event: InventoryReservedEvent): Promise<void> {
    await this.orderQueue.add('inventory.reserved', event);
    logger.info('InventoryReserved event published', { orderId: event.payload.orderId });
  }

  async publishInventoryReservationFailed(event: InventoryReservationFailedEvent): Promise<void> {
    await this.orderQueue.add('inventory.reservation.failed', event);
    logger.info('InventoryReservationFailed event published', { orderId: event.payload.orderId });
  }
}

