import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ClipboardList, History, RotateCcw } from "lucide-react";
import { ErrorState } from "@/components/patterns/error-state";
import { PageHeader } from "@/components/patterns/page-header";
import { StatCard } from "@/components/patterns/stat-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeliverymanScope } from "@/features/deliveryman/useDeliverymanScope";
import { analyticsApi } from "@/lib/api/analytics.api";
import { queryKeys } from "@/lib/query/keys";

export function DeliverymanDashboard() {
  const { deliveryManId, isAvailable, isLoading: isLoadingScope } = useDeliverymanScope();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.analytics.detail(`current-order-${deliveryManId}`),
    queryFn: () => analyticsApi.currentOrder(deliveryManId),
    enabled: Boolean(deliveryManId),
  });

  const ordersActive = data?.order.length ?? 0;
  const transfersActive = data?.w2worder.length ?? 0;
  const supplyActive = (data?.["supply-order"].length ?? 0) + (data?.["return-supply-order"].length ?? 0);
  const returnsActive = data?.["return-order"].length ?? 0;
  const pendingActive = ordersActive + transfersActive + supplyActive;

  if (isError) {
    return (
      <div>
        <PageHeader eyebrow="Delivery Man" title="Dashboard" />
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Delivery Man"
        title="Dashboard"
        description="Your availability and what's currently in motion."
        actions={
          isLoadingScope ? (
            <Skeleton className="h-6 w-20" />
          ) : (
            <Badge
              variant="outline"
              className={
                isAvailable
                  ? "border-transparent bg-status-delivered-bg text-status-delivered-fg"
                  : "border-transparent bg-status-cancelled-bg text-status-cancelled-fg"
              }
            >
              {isAvailable ? "Available" : "Unavailable"}
            </Badge>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/deliveryman/pending" className="rounded-[calc(var(--radius)+1px)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <StatCard
            icon={ClipboardList}
            label="Pending queue"
            value={pendingActive}
            hint="Jobs open to accept or already yours, in motion"
            isLoading={isLoading}
            className="transition-colors hover:border-foreground/20"
          />
        </Link>
        <Link to="/deliveryman/returns" className="rounded-[calc(var(--radius)+1px)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <StatCard
            icon={RotateCcw}
            label="Returns queue"
            value={returnsActive}
            hint="Customer and supplier returns in motion"
            isLoading={isLoading}
            className="transition-colors hover:border-foreground/20"
          />
        </Link>
        <Link to="/deliveryman/completed" className="rounded-[calc(var(--radius)+1px)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <StatCard
            icon={History}
            label="Delivery history"
            value="—"
            hint="Everything you've delivered, across every order type"
            className="transition-colors hover:border-foreground/20"
          />
        </Link>
      </div>
    </div>
  );
}
