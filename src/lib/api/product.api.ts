import { apiClient } from "@/lib/api/client";
import type { GlobalProduct, Product, ProductAddRequest, ProductUpdateRequest } from "@/lib/types/product";

export const productApi = {
  list: () => apiClient.get<Product[]>("/api/product").then((r) => r.data),
  get: (id: string) => apiClient.get<Product>(`/api/product/${id}`).then((r) => r.data),
  create: (data: ProductAddRequest) => apiClient.post<Product>("/api/product", data).then((r) => r.data),
  update: (id: string, data: ProductUpdateRequest) =>
    apiClient.post<Product>(`/api/product/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete<void>(`/api/product/${id}`).then((r) => r.data),

  globalList: () => apiClient.get<GlobalProduct[]>("/api/global-product").then((r) => r.data),
  globalGet: (id: string) => apiClient.get<GlobalProduct>(`/api/global-product/${id}`).then((r) => r.data),
};
