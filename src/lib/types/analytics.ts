export interface MonthRevenue {
  month: string;
  year: string;
  revenue: number;
}

export interface ProductRevenue {
  product_name: string;
  revenue: number;
}

export interface AnalyticsOverview {
  total_revenue: number;
  total_orders: number;
  total_quantity: number;
  total_customers: number;
  month_wise_revenue: MonthRevenue[];
  product_wise_revenue: ProductRevenue[];
}

export interface RecentSale {
  orderId: string;
  customerId: string;
  totalAmount: number;
  date: string;
  profit: number;
}

export interface CurrentOrders {
  order: unknown[];
  "return-order": unknown[];
  "return-supply-order": unknown[];
  "supply-order": unknown[];
  w2worder: unknown[];
}
