import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderStatus, EventType, OrderCreatedEvent } from '@order-lifecycle-platform/event-contracts';
import { EventPublisher } from './event-publisher.service';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('order-service');

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private eventPublisher: EventPublisher,
  ) {}

  async createOrder(userId: string): Promise<Order> {
    const order = this.orderRepository.create({
      userId,
      status: OrderStatus.PENDING,
    });

    const savedOrder = await this.orderRepository.save(order);
    logger.info('Order created', { orderId: savedOrder.id, userId });

    const event: OrderCreatedEvent = {
      type: EventType.ORDER_CREATED,
      payload: {
        orderId: savedOrder.id,
        userId: savedOrder.userId,
        status: savedOrder.status,
        timestamp: new Date(),
      },
    };

    await this.eventPublisher.publishOrderCreated(event);
    return savedOrder;
  }

  async getOrder(orderId: string, userId: string): Promise<Order | null> {
    return this.orderRepository.findOne({ where: { id: orderId, userId } });
  }

  async cancelOrder(orderId: string, userId: string): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id: orderId, userId } });
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status === OrderStatus.CONFIRMED) {
      throw new Error('Cannot cancel confirmed order');
    }

    order.status = OrderStatus.CANCELLED;
    const savedOrder = await this.orderRepository.save(order);
    logger.info('Order cancelled', { orderId: savedOrder.id, userId });
    return savedOrder;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      logger.warn('Order not found for status update', { orderId });
      return;
    }

    order.status = status;
    await this.orderRepository.save(order);
    logger.info('Order status updated', { orderId, status });
  }
}

