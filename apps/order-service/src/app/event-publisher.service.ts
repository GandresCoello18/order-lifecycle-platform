import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  EventType,
  OrderCreatedEvent,
  InventoryReservedEvent,
  InventoryReservationFailedEvent,
  PaymentCompletedEvent,
  PaymentFailedEvent,
} from '@order-lifecycle-platform/event-contracts';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('order-service');

@Injectable()
export class EventPublisher {
  constructor(
    @InjectQueue('order') private orderQueue: Queue,
    @InjectQueue('inventory') private inventoryQueue: Queue,
    @InjectQueue('payment') private paymentQueue: Queue,
    @InjectQueue('notification') private notificationQueue: Queue,
  ) {}

  async publishOrderCreated(event: OrderCreatedEvent): Promise<void> {
    await this.orderQueue.add('order.created', event);
    await this.inventoryQueue.add('order.created', event);
    await this.paymentQueue.add('order.created', event);
    logger.info('OrderCreated event published', { orderId: event.payload.orderId });
  }

  async publishInventoryReserved(event: InventoryReservedEvent): Promise<void> {
    await this.orderQueue.add('inventory.reserved', event);
    logger.info('InventoryReserved event published', { orderId: event.payload.orderId });
  }

  async publishInventoryReservationFailed(event: InventoryReservationFailedEvent): Promise<void> {
    await this.orderQueue.add('inventory.reservation.failed', event);
    logger.info('InventoryReservationFailed event published', { orderId: event.payload.orderId });
  }

  async publishPaymentCompleted(event: PaymentCompletedEvent): Promise<void> {
    await this.orderQueue.add('payment.completed', event);
    logger.info('PaymentCompleted event published', { orderId: event.payload.orderId });
  }

  async publishPaymentFailed(event: PaymentFailedEvent): Promise<void> {
    await this.orderQueue.add('payment.failed', event);
    logger.info('PaymentFailed event published', { orderId: event.payload.orderId });
  }
}

