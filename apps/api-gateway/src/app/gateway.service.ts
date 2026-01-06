import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('api-gateway');

@Injectable()
export class GatewayService {
  private readonly authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
  private readonly orderServiceUrl = process.env.ORDER_SERVICE_URL || 'http://localhost:3002';

  async forwardToAuthService(method: string, path: string, data?: any): Promise<any> {
    const url = `${this.authServiceUrl}${path}`;
    logger.info('Forwarding to auth-service', { method, url });
    try {
      const response = await axios({
        method,
        url,
        data,
      });
      return response.data;
    } catch (error: any) {
      logger.error('Error forwarding to auth-service', { error: error.message });
      throw error;
    }
  }

  async forwardToOrderService(method: string, path: string, data?: any, headers?: any): Promise<any> {
    const url = `${this.orderServiceUrl}${path}`;
    logger.info('Forwarding to order-service', { method, url });
    try {
      const response = await axios({
        method,
        url,
        data,
        headers,
      });
      return response.data;
    } catch (error: any) {
      logger.error('Error forwarding to order-service', { error: error.message });
      throw error;
    }
  }
}

