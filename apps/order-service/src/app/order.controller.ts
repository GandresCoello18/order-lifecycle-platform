import { Controller, Post, Get, Param, Headers } from '@nestjs/common';
import { OrderService } from './order.service';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('order-service');

@Controller('orders')
export class OrderController {
  constructor(private orderService: OrderService) {}

  @Post()
  async createOrder(@Headers('x-user-id') userId: string) {
    if (!userId) {
      throw new Error('User ID not found in request');
    }
    logger.info('Create order request', { userId });
    return this.orderService.createOrder(userId);
  }

  @Get(':id')
  async getOrder(@Param('id') id: string, @Headers('x-user-id') userId: string) {
    if (!userId) {
      throw new Error('User ID not found in request');
    }
    logger.info('Get order request', { orderId: id, userId });
    return this.orderService.getOrder(id, userId);
  }

  @Post(':id/cancel')
  async cancelOrder(@Param('id') id: string, @Headers('x-user-id') userId: string) {
    if (!userId) {
      throw new Error('User ID not found in request');
    }
    logger.info('Cancel order request', { orderId: id, userId });
    return this.orderService.cancelOrder(id, userId);
  }
}

