export interface SupplyOrder {
  id: string;
  product_id: string;
  quantity: string;
  warehouse_id: string;
  supplierId: string;
  total_amount: string;
  status: string;
  date_time: string;
  payment_method: string;
  transaction_id: string;
  delivery_man_id: string;
  delivered_date_time: string;
  pickup_address: string;
  isdelivery_man_Available: boolean;
}

export interface SupplyOrderAddRequest {
  product_id: string;
  quantity: string;
  supplier_id: string;
  warehouse_id: string;
  payment_method: string;
  transaction_id: string;
  pickup_address: string;
  isdelivery_man_Available: boolean;
}

export type SupplyOrderUpdateRequest = Omit<SupplyOrder, "id">;
