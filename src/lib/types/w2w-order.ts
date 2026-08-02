export interface W2WOrder {
  id: string;
  product_id: string;
  quantity: string;
  s_warehouse_id: string;
  warehouseId: string;
  total_amount: string;
  status: string;
  date_time: string;
  delivery_man_id: string;
  delivered_date_time: string;
  orderId: string;
}

export interface W2WOrderAddRequest {
  product_id: string;
  quantity: string;
  s_warehouse_id: string;
  r_warehouse_id: string;
  orderId: string;
}

export type W2WOrderUpdateRequest = Omit<W2WOrder, "id">;
