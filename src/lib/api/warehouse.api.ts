import { apiClient } from "@/lib/api/client";
import type { WareHouse, WareHouseAddRequest, WareHouseUpdateRequest } from "@/lib/types/warehouse";
import type { Order } from "@/lib/types/order";
import type { ReturnOrder } from "@/lib/types/return-order";
import type { W2WOrder } from "@/lib/types/w2w-order";

export const warehouseApi = {
  list: () => apiClient.get<WareHouse[]>("/api/warehouse").then((r) => r.data),
  get: (id: string) => apiClient.get<WareHouse>(`/api/warehouse/${id}`).then((r) => r.data),
  create: (data: WareHouseAddRequest) =>
    apiClient.post<WareHouse>("/api/warehouse", data).then((r) => r.data),
  update: (id: string, data: WareHouseUpdateRequest) =>
    apiClient.post<WareHouse>(`/api/warehouse/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/warehouse/${id}`).then((r) => r.data),
  orders: (id: string) => apiClient.get<Order[]>(`/api/warehouse/${id}/orders`).then((r) => r.data),
  returnOrders: (id: string) =>
    apiClient.get<ReturnOrder[]>(`/api/warehouse/${id}/return-orders`).then((r) => r.data),
  w2wOrders: (id: string) =>
    apiClient.get<W2WOrder[]>(`/api/warehouse/${id}/w2w-orders`).then((r) => r.data),
};
