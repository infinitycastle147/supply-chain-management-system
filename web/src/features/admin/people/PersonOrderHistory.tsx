import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderTypeTabs } from "@/components/patterns/order-workflow/order-type-tabs";
import { OrderSummaryCard } from "@/components/patterns/order-workflow/order-summary-card";
import { EmptyState } from "@/components/patterns/empty-state";
import { customerApi } from "@/lib/api/customer.api";
import { supplierApi } from "@/lib/api/supplier.api";
import { warehouseApi } from "@/lib/api/warehouse.api";
import { queryKeys } from "@/lib/query/keys";
import type { PeopleRole } from "@/features/admin/people/role-config";

interface OrderLike {
  id: string;
  status: string;
}

function OrderList<T extends OrderLike>({
  queryKey,
  queryFn,
  orderType,
  cardLines,
  emptyTitle,
}: {
  queryKey: readonly unknown[];
  queryFn: () => Promise<T[]>;
  orderType: string;
  cardLines: (item: T) => { label: string; value: ReactNode }[];
  emptyTitle: string;
}) {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey, queryFn });

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!data || data.length === 0) return <EmptyState title={emptyTitle} />;

  return (
    <div className="space-y-2">
      {data.map((item) => (
        <OrderSummaryCard
          key={item.id}
          id={item.id}
          status={item.status}
          lines={cardLines(item)}
          onClick={() => navigate(`/admin/orders/${orderType}/${item.id}`)}
        />
      ))}
    </div>
  );
}

// Legacy admin-frontend drilled from a person down into their orders
// (customer -> orders/return-orders, supplier -> supply-orders/return-
// supply-orders, wmanager -> its warehouse's orders/return-orders/w2w-
// orders, resolved the same way useWManagerWarehouse does it elsewhere in
// this app). Admin and deliveryman had no such drill-down in the legacy
// app either, so there's nothing to show here for those two roles.
export function PersonOrderHistory({
  role,
  id,
  data,
}: {
  role: PeopleRole;
  id: string;
  data: Record<string, unknown> | undefined;
}) {
  if (role === "customer") {
    return (
      <Card className="mt-4">
        <CardHeader className="border-b pb-4">
          <CardTitle>Order history</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <OrderTypeTabs
            tabs={[
              {
                value: "orders",
                label: "Orders",
                content: (
                  <OrderList
                    queryKey={queryKeys.order.list({ customerId: id })}
                    queryFn={() => customerApi.orders(id)}
                    orderType="order"
                    cardLines={(o) => [
                      { label: "Product", value: o.product_id },
                      { label: "Qty", value: o.quantity },
                      { label: "Amount", value: `₹${o.total_amount}` },
                      { label: "Date", value: o.date_time },
                    ]}
                    emptyTitle="No orders yet"
                  />
                ),
              },
              {
                value: "returns",
                label: "Returns",
                content: (
                  <OrderList
                    queryKey={queryKeys.returnOrder.list({ customerId: id })}
                    queryFn={() => customerApi.returnOrders(id)}
                    orderType="return-order"
                    cardLines={(o) => [
                      { label: "Product", value: o.product_id },
                      { label: "Qty", value: o.quantity },
                      { label: "Refund", value: `₹${o.refund_amount}` },
                      { label: "Reason", value: o.return_reason },
                    ]}
                    emptyTitle="No returns yet"
                  />
                ),
              },
            ]}
          />
        </CardContent>
      </Card>
    );
  }

  if (role === "supplier") {
    return (
      <Card className="mt-4">
        <CardHeader className="border-b pb-4">
          <CardTitle>Order history</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <OrderTypeTabs
            tabs={[
              {
                value: "supply-orders",
                label: "Supply orders",
                content: (
                  <OrderList
                    queryKey={queryKeys.supplyOrder.list({ supplierId: id })}
                    queryFn={() => supplierApi.supplyOrders(id)}
                    orderType="supply-order"
                    cardLines={(o) => [
                      { label: "Product", value: o.product_id },
                      { label: "Qty", value: o.quantity },
                      { label: "Amount", value: `₹${o.total_amount}` },
                      { label: "Date", value: o.date_time },
                    ]}
                    emptyTitle="No supply orders yet"
                  />
                ),
              },
              {
                value: "return-supply-orders",
                label: "Return supply orders",
                content: (
                  <OrderList
                    queryKey={queryKeys.rso.list({ supplierId: id })}
                    queryFn={() => supplierApi.returnSupplyOrders(id)}
                    orderType="return-supply-order"
                    cardLines={(o) => [
                      { label: "Product", value: o.product_id },
                      { label: "Qty", value: o.quantity },
                      { label: "Refund", value: `₹${o.refund_amount}` },
                      { label: "Reason", value: o.return_reason },
                    ]}
                    emptyTitle="No return supply orders yet"
                  />
                ),
              },
            ]}
          />
        </CardContent>
      </Card>
    );
  }

  if (role === "wmanager") {
    const warehouseId = (data?.warehouse_id as string | undefined) ?? "";
    if (!warehouseId) return null;

    return (
      <Card className="mt-4">
        <CardHeader className="border-b pb-4">
          <CardTitle>Warehouse order history</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <OrderTypeTabs
            tabs={[
              {
                value: "orders",
                label: "Orders",
                content: (
                  <OrderList
                    queryKey={queryKeys.order.list({ warehouseId })}
                    queryFn={() => warehouseApi.orders(warehouseId)}
                    orderType="order"
                    cardLines={(o) => [
                      { label: "Customer", value: o.customerId },
                      { label: "Product", value: o.product_id },
                      { label: "Qty", value: o.quantity },
                      { label: "Date", value: o.date_time },
                    ]}
                    emptyTitle="No orders yet"
                  />
                ),
              },
              {
                value: "returns",
                label: "Returns",
                content: (
                  <OrderList
                    queryKey={queryKeys.returnOrder.list({ warehouseId })}
                    queryFn={() => warehouseApi.returnOrders(warehouseId)}
                    orderType="return-order"
                    cardLines={(o) => [
                      { label: "Customer", value: o.customerId },
                      { label: "Product", value: o.product_id },
                      { label: "Reason", value: o.return_reason },
                    ]}
                    emptyTitle="No returns yet"
                  />
                ),
              },
              {
                value: "transfers",
                label: "Transfers",
                content: (
                  <OrderList
                    queryKey={queryKeys.w2wOrder.list({ warehouseId })}
                    queryFn={() => warehouseApi.w2wOrders(warehouseId)}
                    orderType="w2w-order"
                    cardLines={(o) => [
                      { label: "From", value: o.s_warehouse_id },
                      { label: "Product", value: o.product_id },
                      { label: "Qty", value: o.quantity },
                    ]}
                    emptyTitle="No transfers yet"
                  />
                ),
              },
            ]}
          />
        </CardContent>
      </Card>
    );
  }

  return null;
}
