import { Controller, Post, Get, Param, Body, UseGuards, Request } from '@nestjs/common';
import { GatewayService } from './gateway.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('api-gateway');

class RegisterDto {
  email: string;
  password: string;
}

class LoginDto {
  email: string;
  password: string;
}

@Controller()
export class GatewayController {
  constructor(private gatewayService: GatewayService) {}

  @Post('auth/register')
  async register(@Body() dto: RegisterDto) {
    logger.info('Register request received');
    return this.gatewayService.forwardToAuthService('POST', '/auth/register', dto);
  }

  @Post('auth/login')
  async login(@Body() dto: LoginDto) {
    logger.info('Login request received');
    return this.gatewayService.forwardToAuthService('POST', '/auth/login', dto);
  }

  @Post('orders')
  @UseGuards(JwtAuthGuard)
  async createOrder(@Request() req: any) {
    logger.info('Create order request received', { userId: req.user.userId });
    return this.gatewayService.forwardToOrderService('POST', '/orders', null, {
      'x-user-id': req.user.userId,
    });
  }

  @Get('orders/:id')
  @UseGuards(JwtAuthGuard)
  async getOrder(@Param('id') id: string, @Request() req: any) {
    logger.info('Get order request received', { orderId: id, userId: req.user.userId });
    return this.gatewayService.forwardToOrderService('GET', `/orders/${id}`, null, {
      'x-user-id': req.user.userId,
    });
  }

  @Post('orders/:id/cancel')
  @UseGuards(JwtAuthGuard)
  async cancelOrder(@Param('id') id: string, @Request() req: any) {
    logger.info('Cancel order request received', { orderId: id, userId: req.user.userId });
    return this.gatewayService.forwardToOrderService('POST', `/orders/${id}/cancel`, null, {
      'x-user-id': req.user.userId,
    });
  }
}

