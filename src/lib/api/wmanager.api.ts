import { apiClient } from "@/lib/api/client";
import type { WManagerAddRequest, WManagerOutput, WManagerUpdateRequest } from "@/lib/types/people";

export const wmanagerApi = {
  list: () => apiClient.get<WManagerOutput[]>("/api/wmanager").then((r) => r.data),
  get: (id: string) => apiClient.get<WManagerOutput>(`/api/wmanager/${id}`).then((r) => r.data),
  create: (data: WManagerAddRequest) =>
    apiClient.post<WManagerOutput>("/api/wmanager", data).then((r) => r.data),
  update: (id: string, data: WManagerUpdateRequest) =>
    apiClient.post<WManagerOutput>(`/api/wmanager/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/wmanager/${id}`).then((r) => r.data),
};
