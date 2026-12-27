import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderTypeTabs } from "@/components/patterns/order-workflow/order-type-tabs";
import { OrderStatusActions } from "@/components/patterns/order-workflow/order-status-actions";
import { StatusOrderPage } from "@/features/shared/order-workflow/StatusOrderPage";
import { useAuthStore } from "@/lib/auth/auth-store";
import { supplierApi } from "@/lib/api/supplier.api";
import { supplyOrderApi } from "@/lib/api/supply-order.api";
import { rsoApi } from "@/lib/api/rso.api";
import { queryKeys } from "@/lib/query/keys";
import { categoryOf } from "@/lib/status-colors";

export function SupplierHome() {
  const supplierId = useAuthStore((state) => state.session?.userId ?? "");

  const { data: supplyOrders, isLoading: loadingSupply } = useQuery({
    queryKey: queryKeys.supplyOrder.list({ supplierId }),
    queryFn: () => supplierApi.supplyOrders(supplierId),
    enabled: Boolean(supplierId),
  });
  const { data: returns, isLoading: loadingReturns } = useQuery({
    queryKey: queryKeys.rso.list({ supplierId }),
    queryFn: () => supplierApi.returnSupplyOrders(supplierId),
    enabled: Boolean(supplierId),
  });

  const all = [...(supplyOrders ?? []), ...(returns ?? [])];
  const countOf = (category: "pending" | "in-transit" | "delivered") =>
    all.filter((o) => categoryOf(o.status) === category).length;
  const pendingSupply = (supplyOrders ?? []).filter((o) => categoryOf(o.status) === "pending").length;
  const pendingReturns = (returns ?? []).filter((o) => categoryOf(o.status) === "pending").length;
  const isLoading = loadingSupply || loadingReturns;

  return (
    <div>
      <PageHeader
        eyebrow="Supplier"
        title="Home"
        description={
          isLoading
            ? "Requests from warehouse managers, and where each order stands."
            : `${countOf("in-transit")} in transit, ${countOf("delivered")} completed — across every request.`
        }
      />

      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle>Incoming requests</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <OrderTypeTabs
            tabs={[
              {
                value: "supply",
                label: pendingSupply > 0 ? `Supply orders (${pendingSupply} pending)` : "Supply orders",
                content: (
                  <StatusOrderPage
                    hideHeader
                    queryKey={queryKeys.supplyOrder.list({ supplierId, category: "pending" })}
                    queryFn={() => supplierApi.supplyOrders(supplierId)}
                    category="pending"
                    getId={(item) => item.id}
                    cardLines={(item) => [
                      { label: "Product", value: item.product_id },
                      { label: "Qty", value: item.quantity },
                      { label: "Amount", value: `₹${item.total_amount}` },
                    ]}
                    emptyTitle="No pending supply requests"
                    renderDetailActions={(item, close) => (
                      <OrderStatusActions
                        id={item.id}
                        actions={[
                          { label: "Reject", status: "rejected", variant: "outline", destructive: true },
                          { label: "Approve", status: "approved" },
                        ]}
                        setStatus={supplyOrderApi.setStatus}
                        queryKey={queryKeys.supplyOrder.all}
                        close={close}
                      />
                    )}
                  />
                ),
              },
              {
                value: "returns",
                label: pendingReturns > 0 ? `Returns (${pendingReturns} pending)` : "Returns",
                content: (
                  <StatusOrderPage
                    hideHeader
                    queryKey={queryKeys.rso.list({ supplierId, category: "pending" })}
                    queryFn={() => supplierApi.returnSupplyOrders(supplierId)}
                    category="pending"
                    getId={(item) => item.id}
                    cardLines={(item) => [
                      { label: "Product", value: item.product_id },
                      { label: "Qty", value: item.quantity },
                      { label: "Refund", value: `₹${item.refund_amount}` },
                    ]}
                    emptyTitle="No pending returns"
                    renderDetailActions={(item, close) => (
                      <OrderStatusActions
                        id={item.id}
                        actions={[
                          { label: "Reject", status: "rejected", variant: "outline", destructive: true },
                          { label: "Approve", status: "approved" },
                        ]}
                        setStatus={rsoApi.setStatus}
                        queryKey={queryKeys.rso.all}
                        close={close}
                      />
                    )}
                  />
                ),
              },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
