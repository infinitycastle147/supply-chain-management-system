import { apiClient } from "@/lib/api/client";
import type { CustomerAddRequest, CustomerOutput, CustomerUpdateRequest } from "@/lib/types/people";
import type { Order } from "@/lib/types/order";
import type { ReturnOrder } from "@/lib/types/return-order";

export const customerApi = {
  list: () => apiClient.get<CustomerOutput[]>("/api/customer").then((r) => r.data),
  get: (id: string) => apiClient.get<CustomerOutput>(`/api/customer/${id}`).then((r) => r.data),
  create: (data: CustomerAddRequest) =>
    apiClient.post<CustomerOutput>("/api/customer", data).then((r) => r.data),
  update: (id: string, data: CustomerUpdateRequest) =>
    apiClient.post<CustomerOutput>(`/api/customer/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/customer/${id}`).then((r) => r.data),
  orders: (id: string) => apiClient.get<Order[]>(`/api/customer/${id}/orders`).then((r) => r.data),
  returnOrders: (id: string) =>
    apiClient.get<ReturnOrder[]>(`/api/customer/${id}/return-orders`).then((r) => r.data),
};
