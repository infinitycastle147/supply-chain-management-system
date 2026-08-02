export interface Product {
  id: string;
  name: string;
  expiry_date: string;
  price: string;
  supplierId: string;
  tax: number;
  whole_sale_price: number;
  profit: number;
}

export interface ProductAddRequest {
  name: string;
  expiry_date: string;
  price: string;
  supplierId: string;
  tax: number;
  whole_sale_price: number;
  profit: number;
}

export type ProductUpdateRequest = ProductAddRequest;

// A genuinely different shape from Product — confirmed against
// Models/GlobalProducts.java. Aggregates one product's quantity across
// warehouses; it has no price, so it can't stand in for Product. The
// `globalList`/`globalGet` client methods used to be mistyped as
// returning `Product`.
export interface GlobalProduct {
  id: string;
  name: string;
  quantity: string;
  warehouses: string[];
  quantities: string[];
}
