import { apiClient } from "@/lib/api/client";
import type { AdminAddRequest, AdminOutput, AdminUpdateRequest } from "@/lib/types/people";

export const adminApi = {
  list: () => apiClient.get<AdminOutput[]>("/api/admin").then((r) => r.data),
  get: (id: string) => apiClient.get<AdminOutput>(`/api/admin/${id}`).then((r) => r.data),
  create: (data: AdminAddRequest) => apiClient.post<AdminOutput>("/api/admin", data).then((r) => r.data),
  update: (id: string, data: AdminUpdateRequest) =>
    apiClient.post<AdminOutput>(`/api/admin/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/admin/${id}`).then((r) => r.data),
};
