export interface ReturnSupplyOrder {
  id: string;
  product_id: string;
  quantity: string;
  warehouse_id: string;
  supplierId: string;
  refund_amount: string;
  return_reason: string;
  status: string;
  date_time: string;
  delivery_man_id: string;
  delivered_date_time: string;
  delivery_address: string;
  order_id: string;
}

export interface RSOAddRequest {
  supplier_id: string;
  refund_amount: string;
  return_reason: string;
  delivery_address: string;
  order_id: string;
}

export type RSOUpdateRequest = Omit<ReturnSupplyOrder, "id">;
