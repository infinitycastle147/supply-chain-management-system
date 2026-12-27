import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/patterns/page-header";
import { ErrorState } from "@/components/patterns/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { RevenueChart } from "@/features/admin/dashboard/RevenueChart";
import { RecentSalesList } from "@/features/admin/dashboard/RecentSalesList";
import { analyticsApi } from "@/lib/api/analytics.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";
import type { AnalyticsOverview } from "@/lib/types/analytics";

function Metric({ label, value, isLoading }: { label: string; value: string | number; isLoading?: boolean }) {
  return (
    <div className="flex items-baseline gap-2 px-5 py-3 first:pl-0">
      <span className="field-label text-muted-foreground">{label}</span>
      {isLoading ? (
        <Skeleton className="h-5 w-10" />
      ) : (
        <span className="numeric font-heading text-lg font-semibold text-foreground">{value}</span>
      )}
    </div>
  );
}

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

      <div className="grid gap-4 lg:grid-cols-2">
        <RevenueChart
          title="Revenue by month"
          data={data?.month_wise_revenue}
          xKey="month"
          yKey="revenue"
          isLoading={isLoading}
          headline={{ value: data?.total_revenue ?? 0, unit: "₹" }}
        />
        <RevenueChart
          title="Revenue by product"
          data={data?.product_wise_revenue}
          xKey="product_name"
          yKey="revenue"
          isLoading={isLoading}
        />
      </div>

      <div className="mt-4 flex flex-wrap divide-x divide-border rounded-lg border border-border bg-card px-5 shadow-tile">
        <Metric label="Orders" value={data?.total_orders ?? 0} isLoading={isLoading} />
        <Metric label="Units shipped" value={data?.total_quantity ?? 0} isLoading={isLoading} />
        <Metric label="Customers" value={data?.total_customers ?? 0} isLoading={isLoading} />
      </div>

      <div className="mt-4">
        <RecentSalesList />
      </div>
    </div>
  );
}
