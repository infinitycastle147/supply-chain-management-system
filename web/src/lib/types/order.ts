export interface Order {
  id: string;
  product_id: string;
  quantity: string;
  warehouseId: string;
  customerId: string;
  total_amount: string;
  status: string;
  date_time: string;
  payment_method: string;
  transaction_id: string;
  delivery_man_id: string;
  delivered_date_time: string;
  delivery_address: string;
}

export interface OrderAddRequest {
  product_ids: string[];
  quantities: string[];
  warehouse_id: string;
  customer_id: string;
  payment_method: string;
  transaction_id: string;
  delivery_address: string;
}

export type OrderUpdateRequest = Omit<Order, "id">;
