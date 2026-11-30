import { apiClient } from "@/lib/api/client";
import type { W2WOrder, W2WOrderAddRequest, W2WOrderUpdateRequest } from "@/lib/types/w2w-order";

export const w2wOrderApi = {
  list: () => apiClient.get<W2WOrder[]>("/api/w2worder").then((r) => r.data),
  get: (id: string) => apiClient.get<W2WOrder>(`/api/w2worder/${id}`).then((r) => r.data),
  create: (data: W2WOrderAddRequest) =>
    apiClient.post<W2WOrder>("/api/w2worder", data).then((r) => r.data),
  update: (id: string, data: W2WOrderUpdateRequest) =>
    apiClient.post<W2WOrder>(`/api/w2worder/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/w2worder/${id}`).then((r) => r.data),
  setStatus: (id: string, status: string) =>
    apiClient
      .post<W2WOrder>(`/api/w2worder/${id}/status`, null, { params: { status } })
      .then((r) => r.data),
  assign: (deliveryManId: string, orderId: string) =>
    apiClient
      .post<W2WOrder>(`/api/w2worder/assignBydeliveryman/${deliveryManId}/data`, null, {
        params: { data: orderId },
      })
      .then((r) => r.data),
};
