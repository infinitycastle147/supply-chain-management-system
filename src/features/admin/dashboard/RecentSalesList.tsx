import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/patterns/empty-state";
import { ErrorState } from "@/components/patterns/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { analyticsApi } from "@/lib/api/analytics.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";

export function RecentSalesList() {
  const { data, isLoading, isError, error, refetch } = useQuery<
    Awaited<ReturnType<typeof analyticsApi.recentSales>>,
    ApiError
  >({
    queryKey: queryKeys.analytics.list({ type: "recent-sales" }),
    queryFn: analyticsApi.recentSales,
  });

  return (
    <Card>
      <CardHeader className="border-b pb-4">
        <CardTitle>Recent sales</CardTitle>
        <CardDescription>The latest orders billed across the network.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="space-y-2 px-(--card-spacing)">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="px-(--card-spacing)">
            <ErrorState message={error?.message} onRetry={() => refetch()} />
          </div>
        ) : !data || data.length === 0 ? (
          <div className="px-(--card-spacing)">
            <EmptyState
              title="No sales yet"
              description="Completed customer orders will appear here as they're billed."
            />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((sale) => (
              <li
                key={sale.orderId}
                className="flex items-center gap-4 px-(--card-spacing) py-3"
              >
                <span className="code w-16 shrink-0 text-muted-foreground">
                  #{sale.orderId}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.8125rem] font-medium">
                    Customer {sale.customerId}
                  </p>
                  <p className="eyebrow mt-0.5 text-[0.625rem]">{sale.date}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="numeric text-[0.8125rem] font-medium">₹{sale.totalAmount}</p>
                  {/* Muted, not status-delivered-fg — that green is reserved for
                      the "delivered" order status, and profit isn't a status. */}
                  <p className="numeric mt-0.5 text-[0.6875rem] text-muted-foreground">
                    +₹{sale.profit}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
