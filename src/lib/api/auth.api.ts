import { apiClient } from "@/lib/api/client";
import type { ChangePasswordRequest } from "@/lib/types/people";
import type { LoginRequest, LoginResponse } from "@/lib/types/auth";

export const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<LoginResponse>("/auth/login", data).then((r) => r.data),

  changePassword: (data: ChangePasswordRequest) =>
    apiClient.post<void>("/auth/change-password", data).then((r) => r.data),
};
