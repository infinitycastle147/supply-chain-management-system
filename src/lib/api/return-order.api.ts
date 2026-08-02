import { apiClient } from "@/lib/api/client";
import type {
  ReturnOrder,
  ReturnOrderAddRequest,
  ReturnOrderUpdateRequest,
} from "@/lib/types/return-order";

export const returnOrderApi = {
  list: () => apiClient.get<ReturnOrder[]>("/api/return-order").then((r) => r.data),
  get: (id: string) => apiClient.get<ReturnOrder>(`/api/return-order/${id}`).then((r) => r.data),
  create: (data: ReturnOrderAddRequest) =>
    apiClient.post<ReturnOrder>("/api/return-order", data).then((r) => r.data),
  update: (id: string, data: ReturnOrderUpdateRequest) =>
    apiClient.post<ReturnOrder>(`/api/return-order/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/return-order/${id}`).then((r) => r.data),
  setStatus: (id: string, status: string) =>
    apiClient
      .post<ReturnOrder>(`/api/return-order/${id}/status`, null, { params: { status } })
      .then((r) => r.data),
  assign: (deliveryManId: string, orderId: string) =>
    apiClient
      .post<ReturnOrder>(`/api/return-order/assignBydeliveryman/${deliveryManId}/data`, null, {
        params: { data: orderId },
      })
      .then((r) => r.data),
};
