export interface AdminOutput {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface CustomerOutput {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  pincode: string;
}

export interface SupplierOutput {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  pincode: string;
}

export interface WManagerOutput {
  id: string;
  name: string;
  email: string;
  phone: string;
  warehouse_id: string;
}

export interface DeliveryManOutput {
  id: string;
  name: string;
  email: string;
  phone: string;
  warehouseId: string;
  status: string;
}

export interface AdminAddRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
}
export type AdminUpdateRequest = Omit<AdminAddRequest, "password">;

export interface CustomerAddRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  pincode: string;
}
export type CustomerUpdateRequest = Omit<CustomerAddRequest, "password">;

export interface SupplierAddRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  pincode: string;
}
export type SupplierUpdateRequest = Omit<SupplierAddRequest, "password">;

export interface WManagerAddRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  warehouse_id: string;
}
export interface WManagerUpdateRequest {
  name: string;
  email: string;
  phone: string;
  warehouseId: string;
}

export interface DeliveryManAddRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  warehouseId: string;
}
export interface DeliveryManUpdateRequest {
  name: string;
  email: string;
  phone: string;
  warehouseId: string;
  status: string;
}

export interface ChangePasswordRequest {
  email: string;
  oldPassword: string;
  newPassword: string;
}
