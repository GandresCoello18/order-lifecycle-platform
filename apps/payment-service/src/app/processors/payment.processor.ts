import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  EventType,
  OrderCreatedEvent,
  PaymentCompletedEvent,
  PaymentFailedEvent,
} from '@order-lifecycle-platform/event-contracts';
import { EventPublisher } from '../event-publisher.service';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('payment-service');

@Processor('payment')
export class PaymentProcessor extends WorkerHost {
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

    // Simular procesamiento de pago (80% éxito, 20% fallo)
    const success = Math.random() > 0.2;

    if (success) {
      const completedEvent: PaymentCompletedEvent = {
        type: EventType.PAYMENT_COMPLETED,
        payload: {
          orderId,
          userId,
          amount: 99.99,
          transactionId: `txn-${Date.now()}`,
          timestamp: new Date(),
        },
      };
      await this.eventPublisher.publishPaymentCompleted(completedEvent);
    } else {
      const failedEvent: PaymentFailedEvent = {
        type: EventType.PAYMENT_FAILED,
        payload: {
          orderId,
          userId,
          reason: 'Insufficient funds',
          timestamp: new Date(),
        },
      };
      await this.eventPublisher.publishPaymentFailed(failedEvent);
    }
  }
}

