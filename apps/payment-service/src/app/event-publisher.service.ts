import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  PaymentCompletedEvent,
  PaymentFailedEvent,
} from '@order-lifecycle-platform/event-contracts';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('payment-service');

@Injectable()
export class EventPublisher {
  constructor(@InjectQueue('order') private orderQueue: Queue) {}

  async publishPaymentCompleted(event: PaymentCompletedEvent): Promise<void> {
    await this.orderQueue.add('payment.completed', event);
    logger.info('PaymentCompleted event published', { orderId: event.payload.orderId });
  }

  async publishPaymentFailed(event: PaymentFailedEvent): Promise<void> {
    await this.orderQueue.add('payment.failed', event);
    logger.info('PaymentFailed event published', { orderId: event.payload.orderId });
  }
}

