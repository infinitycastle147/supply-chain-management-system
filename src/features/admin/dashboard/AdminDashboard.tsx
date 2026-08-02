import { useQuery } from "@tanstack/react-query";
import { DollarSign, ClipboardList, Package, Users } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { StatCard } from "@/components/patterns/stat-card";
import { ErrorState } from "@/components/patterns/error-state";
import { RevenueChart } from "@/features/admin/dashboard/RevenueChart";
import { RecentSalesList } from "@/features/admin/dashboard/RecentSalesList";
import { analyticsApi } from "@/lib/api/analytics.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";
import type { AnalyticsOverview } from "@/lib/types/analytics";

export function AdminDashboard() {
  const { data, isLoading, isError, error, refetch } = useQuery<AnalyticsOverview, ApiError>({
    queryKey: queryKeys.analytics.detail("overview"),
    queryFn: analyticsApi.overview,
  });

  if (isError) {
    return (
      <div>
        <PageHeader eyebrow="Admin · Network overview" title="Dashboard" />
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Network overview"
        title="Dashboard"
        description="Revenue, volume and demand across every warehouse, supplier and route."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          unit="₹"
          value={data?.total_revenue ?? 0}
          icon={DollarSign}
          isLoading={isLoading}
        />
        <StatCard
          label="Orders"
          value={data?.total_orders ?? 0}
          icon={ClipboardList}
          isLoading={isLoading}
        />
        <StatCard
          label="Units shipped"
          value={data?.total_quantity ?? 0}
          icon={Package}
          isLoading={isLoading}
        />
        <StatCard
          label="Customers"
          value={data?.total_customers ?? 0}
          icon={Users}
          isLoading={isLoading}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <RevenueChart
          title="Revenue by month"
          data={data?.month_wise_revenue}
          xKey="month"
          yKey="revenue"
          isLoading={isLoading}
        />
        <RevenueChart
          title="Revenue by product"
          data={data?.product_wise_revenue}
          xKey="product_name"
          yKey="revenue"
          isLoading={isLoading}
        />
      </div>

      <div className="mt-4">
        <RecentSalesList />
      </div>
    </div>
  );
}
