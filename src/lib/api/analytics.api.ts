import { apiClient } from "@/lib/api/client";
import type { AnalyticsOverview, CurrentOrders, RecentSale } from "@/lib/types/analytics";

// These endpoints already live directly on the main backend (folded in
// from the old standalone `analytics-api` Flask service per root
// TASKS.md) — never reintroduce a separate microservice base URL here.
export const analyticsApi = {
  overview: () =>
    apiClient.get<AnalyticsOverview>("/api/admin/analytics/overview").then((r) => r.data),
  recentSales: () =>
    apiClient.get<RecentSale[]>("/api/admin/analytics/recent-sales").then((r) => r.data),
  currentOrder: (deliveryManId: string) =>
    apiClient
      .get<CurrentOrders>(`/api/deliveryman/${deliveryManId}/current-order`)
      .then((r) => r.data),
};
