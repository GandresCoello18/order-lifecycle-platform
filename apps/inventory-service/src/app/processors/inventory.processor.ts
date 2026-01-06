import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  EventType,
  OrderCreatedEvent,
  InventoryReservedEvent,
  InventoryReservationFailedEvent,
} from '@order-lifecycle-platform/event-contracts';
import { EventPublisher } from '../event-publisher.service';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('inventory-service');

@Processor('inventory')
export class InventoryProcessor extends WorkerHost {
  constructor(private eventPublisher: EventPublisher) {
    super();
  }

  async process(job: Job): Promise<void> {
    const event = job.data;

    if (event.type === EventType.ORDER_CREATED) {
      await this.handleOrderCreated(event as OrderCreatedEvent);
    } else {
      logger.warn('Unknown event type', { type: event.type });
    }
  }

  private async handleOrderCreated(event: OrderCreatedEvent): Promise<void> {
    const { orderId, userId } = event.payload;
    logger.info('Processing OrderCreated event', { orderId, userId });

    // Simular reserva de inventario (70% éxito, 30% fallo)
    const success = Math.random() > 0.3;

    if (success) {
      const reservedEvent: InventoryReservedEvent = {
        type: EventType.INVENTORY_RESERVED,
        payload: {
          orderId,
          userId,
          items: [
            { productId: 'product-1', quantity: 2 },
            { productId: 'product-2', quantity: 1 },
          ],
          timestamp: new Date(),
        },
      };
      await this.eventPublisher.publishInventoryReserved(reservedEvent);
    } else {
      const failedEvent: InventoryReservationFailedEvent = {
        type: EventType.INVENTORY_RESERVATION_FAILED,
        payload: {
          orderId,
          userId,
          reason: 'Insufficient inventory',
          timestamp: new Date(),
        },
      };
      await this.eventPublisher.publishInventoryReservationFailed(failedEvent);
    }
  }
}

