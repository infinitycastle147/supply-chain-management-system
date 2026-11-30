import { apiClient } from "@/lib/api/client";
import type { Order, OrderAddRequest, OrderUpdateRequest } from "@/lib/types/order";

export const orderApi = {
  list: () => apiClient.get<Order[]>("/api/order").then((r) => r.data),
  get: (id: string) => apiClient.get<Order>(`/api/order/${id}`).then((r) => r.data),
  // Backend creates one Order document per line item (see
  // OrderController.addOrder) and returns the whole batch — not a single
  // Order like the other domains' create().
  create: (data: OrderAddRequest) => apiClient.post<Order[]>("/api/order", data).then((r) => r.data),
  update: (id: string, data: OrderUpdateRequest) =>
    apiClient.post<Order>(`/api/order/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/order/${id}`).then((r) => r.data),
  setStatus: (id: string, status: string) =>
    apiClient.post<Order>(`/api/order/${id}/status`, null, { params: { status } }).then((r) => r.data),
  // Backend contract: path id is the delivery man, `data` query param is the
  // order id being claimed. Only succeeds for a "pending" order and an
  // "available" delivery man — see OrderController.assignDeliverymanById.
  assign: (deliveryManId: string, orderId: string) =>
    apiClient
      .post<Order>(`/api/order/assignBydeliveryman/${deliveryManId}/data`, null, { params: { data: orderId } })
      .then((r) => r.data),
};
