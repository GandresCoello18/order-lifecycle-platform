import { EventType } from './enums';
import {
  BaseEventPayload,
  OrderCreatedPayload,
  InventoryReservedPayload,
  InventoryReservationFailedPayload,
  PaymentCompletedPayload,
  PaymentFailedPayload,
  OrderConfirmedPayload,
  OrderCancelledPayload,
} from './payloads';

export interface BaseEvent {
  type: EventType;
  payload: BaseEventPayload;
}

export interface OrderCreatedEvent extends BaseEvent {
  type: EventType.ORDER_CREATED;
  payload: OrderCreatedPayload;
}

export interface InventoryReservedEvent extends BaseEvent {
  type: EventType.INVENTORY_RESERVED;
  payload: InventoryReservedPayload;
}

export interface InventoryReservationFailedEvent extends BaseEvent {
  type: EventType.INVENTORY_RESERVATION_FAILED;
  payload: InventoryReservationFailedPayload;
}

export interface PaymentCompletedEvent extends BaseEvent {
  type: EventType.PAYMENT_COMPLETED;
  payload: PaymentCompletedPayload;
}

export interface PaymentFailedEvent extends BaseEvent {
  type: EventType.PAYMENT_FAILED;
  payload: PaymentFailedPayload;
}

export interface OrderConfirmedEvent extends BaseEvent {
  type: EventType.ORDER_CONFIRMED;
  payload: OrderConfirmedPayload;
}

export interface OrderCancelledEvent extends BaseEvent {
  type: EventType.ORDER_CANCELLED;
  payload: OrderCancelledPayload;
}

export type DomainEvent =
  | OrderCreatedEvent
  | InventoryReservedEvent
  | InventoryReservationFailedEvent
  | PaymentCompletedEvent
  | PaymentFailedEvent
  | OrderConfirmedEvent
  | OrderCancelledEvent;

