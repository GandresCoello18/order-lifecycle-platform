import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  EventType,
  OrderConfirmedEvent,
  OrderCancelledEvent,
} from '@order-lifecycle-platform/event-contracts';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('notification-service');

@Processor('notification')
export class NotificationProcessor extends WorkerHost {
  async process(job: Job): Promise<void> {
    const event = job.data;

    switch (event.type) {
      case EventType.ORDER_CONFIRMED:
        await this.handleOrderConfirmed(event as OrderConfirmedEvent);
        break;
      case EventType.ORDER_CANCELLED:
        await this.handleOrderCancelled(event as OrderCancelledEvent);
        break;
      default:
        logger.warn('Unknown event type', { type: event.type });
    }
  }

  private async handleOrderConfirmed(event: OrderConfirmedEvent): Promise<void> {
    const { orderId, userId } = event.payload;
    logger.info('📧 Sending confirmation notification', {
      orderId,
      userId,
      message: `Order ${orderId} has been confirmed!`,
    });
    // Simular envío de notificación
  }

  private async handleOrderCancelled(event: OrderCancelledEvent): Promise<void> {
    const { orderId, userId, reason } = event.payload;
    logger.info('📧 Sending cancellation notification', {
      orderId,
      userId,
      reason,
      message: `Order ${orderId} has been cancelled: ${reason}`,
    });
    // Simular envío de notificación
  }
}

