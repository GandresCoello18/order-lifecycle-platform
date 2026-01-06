import { OrderStatus } from './enums';

export interface BaseEventPayload {
  orderId: string;
  userId: string;
  timestamp: Date;
}

export interface OrderCreatedPayload extends BaseEventPayload {
  status: OrderStatus;
}

export interface InventoryReservedPayload extends BaseEventPayload {
  items: Array<{ productId: string; quantity: number }>;
}

export interface InventoryReservationFailedPayload extends BaseEventPayload {
  reason: string;
}

export interface PaymentCompletedPayload extends BaseEventPayload {
  amount: number;
  transactionId: string;
}

export interface PaymentFailedPayload extends BaseEventPayload {
  reason: string;
}

export interface OrderConfirmedPayload extends BaseEventPayload {
  status: OrderStatus.CONFIRMED;
}

export interface OrderCancelledPayload extends BaseEventPayload {
  status: OrderStatus.CANCELLED;
  reason: string;
}

