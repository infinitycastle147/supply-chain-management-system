export interface ReturnOrder {
  id: string;
  product_id: string;
  quantity: string;
  warehouseId: string;
  customerId: string;
  refund_amount: string;
  return_reason: string;
  status: string;
  date_time: string;
  delivery_man_id: string;
  delivered_date_time: string;
  pickup_address: string;
  order_id: string;
}

export interface ReturnOrderAddRequest {
  order_id: string;
  customer_id: string;
  return_reason: string;
  pickup_address: string;
}

export type ReturnOrderUpdateRequest = Omit<ReturnOrder, "id">;
