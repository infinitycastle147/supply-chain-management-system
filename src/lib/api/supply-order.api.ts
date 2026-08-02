import { apiClient } from "@/lib/api/client";
import type {
  SupplyOrder,
  SupplyOrderAddRequest,
  SupplyOrderUpdateRequest,
} from "@/lib/types/supply-order";

export const supplyOrderApi = {
  list: () => apiClient.get<SupplyOrder[]>("/api/supply-order").then((r) => r.data),
  get: (id: string) => apiClient.get<SupplyOrder>(`/api/supply-order/${id}`).then((r) => r.data),
  create: (data: SupplyOrderAddRequest) =>
    apiClient.post<SupplyOrder>("/api/supply-order", data).then((r) => r.data),
  update: (id: string, data: SupplyOrderUpdateRequest) =>
    apiClient.post<SupplyOrder>(`/api/supply-order/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/supply-order/${id}`).then((r) => r.data),
  setStatus: (id: string, status: string) =>
    apiClient
      .post<SupplyOrder>(`/api/supply-order/${id}/status`, null, { params: { status } })
      .then((r) => r.data),
  // Different contract from the other 3 order types' assign endpoints: only
  // valid for an "approved" order (not "pending"), and it doesn't change
  // status — it sets delivery_man_id + isdelivery_man_Available so the
  // delivery man can then progress it via setStatus. See
  // SupplyOrderService.SetIsDelivery_manAvailableByDid.
  assign: (deliveryManId: string, supplyOrderId: string) =>
    apiClient
      .post<SupplyOrder>(`/api/supply-order/SetSupplyorderByDeliverymanid/${deliveryManId}/data`, null, {
        params: { data: supplyOrderId },
      })
      .then((r) => r.data),
};
