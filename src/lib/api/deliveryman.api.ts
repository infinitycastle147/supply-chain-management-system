import { apiClient } from "@/lib/api/client";
import type {
  DeliveryManAddRequest,
  DeliveryManOutput,
  DeliveryManUpdateRequest,
} from "@/lib/types/people";

export const deliverymanApi = {
  list: () => apiClient.get<DeliveryManOutput[]>("/api/deliveryman").then((r) => r.data),
  get: (id: string) => apiClient.get<DeliveryManOutput>(`/api/deliveryman/${id}`).then((r) => r.data),
  profile: (id: string) =>
    apiClient.get<DeliveryManOutput>(`/api/deliveryman/profile/${id}`).then((r) => r.data),
  create: (data: DeliveryManAddRequest) =>
    apiClient.post<DeliveryManOutput>("/api/deliveryman", data).then((r) => r.data),
  update: (id: string, data: DeliveryManUpdateRequest) =>
    apiClient.post<DeliveryManOutput>(`/api/deliveryman/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/deliveryman/${id}`).then((r) => r.data),
};
