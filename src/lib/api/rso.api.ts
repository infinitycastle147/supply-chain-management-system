import { apiClient } from "@/lib/api/client";
import type { ReturnSupplyOrder, RSOAddRequest, RSOUpdateRequest } from "@/lib/types/rso";

export const rsoApi = {
  list: () => apiClient.get<ReturnSupplyOrder[]>("/api/return-supply-order").then((r) => r.data),
  get: (id: string) =>
    apiClient.get<ReturnSupplyOrder>(`/api/return-supply-order/${id}`).then((r) => r.data),
  create: (data: RSOAddRequest) =>
    apiClient.post<ReturnSupplyOrder>("/api/return-supply-order", data).then((r) => r.data),
  update: (id: string, data: RSOUpdateRequest) =>
    apiClient.post<ReturnSupplyOrder>(`/api/return-supply-order/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/return-supply-order/${id}`).then((r) => r.data),
  setStatus: (id: string, status: string) =>
    apiClient
      .post<ReturnSupplyOrder>(`/api/return-supply-order/${id}/status`, null, { params: { status } })
      .then((r) => r.data),
  // Unlike the other 4 order types, RSOController has no dedicated
  // assign-by-deliveryman endpoint — fall back to the generic update with
  // delivery_man_id + status patched in. This skips the availability-toggle
  // side effect the dedicated endpoints give the delivery man's own record,
  // matching the asymmetry already present in the backend.
  assign: async (deliveryManId: string, id: string) => {
    const current = await apiClient.get<ReturnSupplyOrder>(`/api/return-supply-order/${id}`).then((r) => r.data);
    const { id: _id, ...rest } = current;
    void _id;
    return apiClient
      .post<ReturnSupplyOrder>(`/api/return-supply-order/${id}`, {
        ...rest,
        delivery_man_id: deliveryManId,
        status: "shipped",
      })
      .then((r) => r.data);
  },
};
