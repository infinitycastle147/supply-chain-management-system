import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ErrorState } from "@/components/patterns/error-state";
import { PageHeader } from "@/components/patterns/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
        <Card size="sm">
          <CardContent className="flex items-center justify-between">
            <div>
              <CardTitle>Pending queue</CardTitle>
              <p className="field-label mt-1 text-muted-foreground">
                {isLoading ? <Skeleton className="h-4 w-16" /> : `${pendingActive} in motion`}
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/deliveryman/pending">Open</Link>
            </Button>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="flex items-center justify-between">
            <div>
              <CardTitle>Returns queue</CardTitle>
              <p className="field-label mt-1 text-muted-foreground">
                {isLoading ? <Skeleton className="h-4 w-16" /> : `${returnsActive} in motion`}
              </p>
            </div>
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
