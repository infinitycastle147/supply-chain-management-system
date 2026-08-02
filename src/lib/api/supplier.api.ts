import { apiClient } from "@/lib/api/client";
import type { SupplierAddRequest, SupplierOutput, SupplierUpdateRequest } from "@/lib/types/people";
import type { SupplyOrder } from "@/lib/types/supply-order";
import type { ReturnSupplyOrder } from "@/lib/types/rso";

export const supplierApi = {
  list: () => apiClient.get<SupplierOutput[]>("/api/supplier").then((r) => r.data),
  get: (id: string) => apiClient.get<SupplierOutput>(`/api/supplier/${id}`).then((r) => r.data),
  create: (data: SupplierAddRequest) =>
    apiClient.post<SupplierOutput>("/api/supplier", data).then((r) => r.data),
  update: (id: string, data: SupplierUpdateRequest) =>
    apiClient.post<SupplierOutput>(`/api/supplier/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/supplier/${id}`).then((r) => r.data),
  supplyOrders: (id: string) =>
    apiClient.get<SupplyOrder[]>(`/api/supplier/${id}/supply-orders`).then((r) => r.data),
  returnSupplyOrders: (id: string) =>
    apiClient.get<ReturnSupplyOrder[]>(`/api/supplier/${id}/return-supply-orders`).then((r) => r.data),
};
