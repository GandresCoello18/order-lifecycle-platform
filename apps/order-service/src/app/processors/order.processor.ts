import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  EventType,
  OrderStatus,
  InventoryReservedEvent,
  InventoryReservationFailedEvent,
  PaymentCompletedEvent,
  PaymentFailedEvent,
  OrderConfirmedEvent,
  OrderCancelledEvent,
} from '@order-lifecycle-platform/event-contracts';
import { OrderService } from '../order.service';
import { EventPublisher } from '../event-publisher.service';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('order-service');

@Processor('order')
export class OrderProcessor extends WorkerHost {
  private inventoryReserved = new Map<string, boolean>();
  private paymentCompleted = new Map<string, boolean>();
  private inventoryFailed = new Map<string, boolean>();
  private paymentFailed = new Map<string, boolean>();

  constructor(
    private orderService: OrderService,
    private eventPublisher: EventPublisher,
  ) {
    super();
  }

  async process(job: Job): Promise<void> {
    const event = job.data;

    switch (event.type) {
      case EventType.INVENTORY_RESERVED:
        await this.handleInventoryReserved(event as InventoryReservedEvent);
        break;
      case EventType.INVENTORY_RESERVATION_FAILED:
        await this.handleInventoryReservationFailed(event as InventoryReservationFailedEvent);
        break;
      case EventType.PAYMENT_COMPLETED:
        await this.handlePaymentCompleted(event as PaymentCompletedEvent);
        break;
      case EventType.PAYMENT_FAILED:
        await this.handlePaymentFailed(event as PaymentFailedEvent);
        break;
      default:
        logger.warn('Unknown event type', { type: event.type });
    }
  }

  private async handleInventoryReserved(event: InventoryReservedEvent): Promise<void> {
    const { orderId } = event.payload;
    this.inventoryReserved.set(orderId, true);
    logger.info('Inventory reserved for order', { orderId });
    await this.checkOrderConfirmation(orderId, event.payload.userId);
  }

  private async handleInventoryReservationFailed(event: InventoryReservationFailedEvent): Promise<void> {
    const { orderId } = event.payload;
    this.inventoryFailed.set(orderId, true);
    logger.info('Inventory reservation failed for order', { orderId, reason: event.payload.reason });
    await this.cancelOrder(orderId, event.payload.userId, event.payload.reason);
  }

  private async handlePaymentCompleted(event: PaymentCompletedEvent): Promise<void> {
    const { orderId } = event.payload;
    this.paymentCompleted.set(orderId, true);
    logger.info('Payment completed for order', { orderId });
    await this.checkOrderConfirmation(orderId, event.payload.userId);
  }

  private async handlePaymentFailed(event: PaymentFailedEvent): Promise<void> {
    const { orderId } = event.payload;
    this.paymentFailed.set(orderId, true);
    logger.info('Payment failed for order', { orderId, reason: event.payload.reason });
    await this.cancelOrder(orderId, event.payload.userId, event.payload.reason);
  }

  private async checkOrderConfirmation(orderId: string, userId: string): Promise<void> {
    const hasInventory = this.inventoryReserved.get(orderId) === true;
    const hasPayment = this.paymentCompleted.get(orderId) === true;

    if (hasInventory && hasPayment) {
      await this.orderService.updateOrderStatus(orderId, OrderStatus.CONFIRMED);
      
      const confirmedEvent: OrderConfirmedEvent = {
        type: EventType.ORDER_CONFIRMED,
        payload: {
          orderId,
          userId,
          status: OrderStatus.CONFIRMED,
          timestamp: new Date(),
        },
      };

      // Publish to notification queue
      const { Queue } = await import('bullmq');
      const notificationQueue = new Queue('notification', {
        connection: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
        },
      });
      await notificationQueue.add('order.confirmed', confirmedEvent);
      await notificationQueue.close();

      logger.info('Order confirmed', { orderId });
    }
  }

  private async cancelOrder(orderId: string, userId: string, reason: string): Promise<void> {
    await this.orderService.updateOrderStatus(orderId, OrderStatus.CANCELLED);
    
    const cancelledEvent: OrderCancelledEvent = {
      type: EventType.ORDER_CANCELLED,
      payload: {
        orderId,
        userId,
        status: OrderStatus.CANCELLED,
        reason,
        timestamp: new Date(),
      },
    };

    // Publish to notification queue
    const { Queue } = await import('bullmq');
    const notificationQueue = new Queue('notification', {
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    });
    await notificationQueue.add('order.cancelled', cancelledEvent);
    await notificationQueue.close();

    logger.info('Order cancelled', { orderId, reason });
  }
}

