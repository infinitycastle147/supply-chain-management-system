import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CircleDot, ClipboardList, Truck, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/patterns/page-header";
import { StatCard } from "@/components/patterns/stat-card";
import { ErrorState } from "@/components/patterns/error-state";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="My status"
          value={isAvailable ? "Available" : "Unavailable"}
          icon={CircleDot}
          rail={isAvailable ? "bg-status-delivered" : "bg-status-cancelled"}
          isLoading={isLoadingScope}
        />
        <StatCard label="Customer orders" value={ordersActive} icon={ClipboardList} isLoading={isLoading} />
        <StatCard label="Transfers" value={transfersActive} icon={Truck} isLoading={isLoading} />
        <StatCard label="Supply & returns" value={supplyActive + returnsActive} icon={RotateCcw} isLoading={isLoading} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardContent className="flex items-center justify-between">
            <CardTitle>Pending queue</CardTitle>
            <Button asChild size="sm" variant="outline">
              <Link to="/deliveryman/pending">Open</Link>
            </Button>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="flex items-center justify-between">
            <CardTitle>Returns queue</CardTitle>
            <Button asChild size="sm" variant="outline">
              <Link to="/deliveryman/returns">Open</Link>
            </Button>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="flex items-center justify-between">
            <CardTitle>Delivery history</CardTitle>
            <Button asChild size="sm" variant="outline">
              <Link to="/deliveryman/completed">Open</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
