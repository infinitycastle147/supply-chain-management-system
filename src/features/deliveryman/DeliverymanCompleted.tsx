import { PageHeader } from "@/components/patterns/page-header";
import { OrderTypeTabs } from "@/components/patterns/order-workflow/order-type-tabs";
import { StatusOrderPage } from "@/features/shared/order-workflow/StatusOrderPage";
import { useDeliverymanScope } from "@/features/deliveryman/useDeliverymanScope";
import { orderApi } from "@/lib/api/order.api";
import { w2wOrderApi } from "@/lib/api/w2w-order.api";
import { supplyOrderApi } from "@/lib/api/supply-order.api";
import { returnOrderApi } from "@/lib/api/return-order.api";
import { rsoApi } from "@/lib/api/rso.api";
import { queryKeys } from "@/lib/query/keys";

// Pure history — everything this delivery man has actually delivered,
// across all 5 order types. No actions, just StatusOrderPage's built-in
// category filter (delivered) plus scoping to "delivered by me".
export function DeliverymanCompleted() {
  const { deliveryManId, isLoading } = useDeliverymanScope();

  if (isLoading || !deliveryManId) {
    return (
      <div>
        <PageHeader eyebrow="Delivery Man" title="Completed" />
      </div>
    );
  }

  const mine = (deliveryManIdField: string) => deliveryManIdField === deliveryManId;

  return (
    <div>
      <PageHeader eyebrow="Delivery Man" title="Completed" description="Every job you've delivered." />
      <OrderTypeTabs
        tabs={[
          {
            value: "orders",
            label: "Customer orders",
            content: (
              <StatusOrderPage
                hideHeader
                queryKey={queryKeys.order.list({ deliveryManId, category: "delivered" })}
                queryFn={orderApi.list}
                category="delivered"
                extraFilter={(o) => mine(o.delivery_man_id)}
                getId={(o) => o.id}
                cardLines={(o) => [
                  { label: "Customer", value: o.customerId },
                  { label: "Product", value: o.product_id },
                  { label: "Delivered", value: o.delivered_date_time },
                ]}
                emptyTitle="No completed customer orders yet"
              />
            ),
          },
          {
            value: "transfers",
            label: "Transfers",
            content: (
              <StatusOrderPage
                hideHeader
                queryKey={queryKeys.w2wOrder.list({ deliveryManId, category: "delivered" })}
                queryFn={w2wOrderApi.list}
                category="delivered"
                extraFilter={(o) => mine(o.delivery_man_id)}
                getId={(o) => o.id}
                cardLines={(o) => [
                  { label: "From", value: o.s_warehouse_id },
                  { label: "To", value: o.warehouseId },
                  { label: "Delivered", value: o.delivered_date_time },
                ]}
                emptyTitle="No completed transfers yet"
              />
            ),
          },
          {
            value: "supply",
            label: "Supply pickups",
            content: (
              <StatusOrderPage
                hideHeader
                queryKey={queryKeys.supplyOrder.list({ deliveryManId, category: "delivered" })}
                queryFn={supplyOrderApi.list}
                category="delivered"
                extraFilter={(o) => mine(o.delivery_man_id)}
                getId={(o) => o.id}
                cardLines={(o) => [
                  { label: "Supplier", value: o.supplierId },
                  { label: "Product", value: o.product_id },
                  { label: "Delivered", value: o.delivered_date_time },
                ]}
                emptyTitle="No completed supply pickups yet"
              />
            ),
          },
          {
            value: "customer-returns",
            label: "Customer returns",
            content: (
              <StatusOrderPage
                hideHeader
                queryKey={queryKeys.returnOrder.list({ deliveryManId, category: "delivered" })}
                queryFn={returnOrderApi.list}
                category="delivered"
                extraFilter={(o) => mine(o.delivery_man_id)}
                getId={(o) => o.id}
                cardLines={(o) => [
                  { label: "Customer", value: o.customerId },
                  { label: "Product", value: o.product_id },
                  { label: "Delivered", value: o.delivered_date_time },
                ]}
                emptyTitle="No completed customer returns yet"
              />
            ),
          },
          {
            value: "supplier-returns",
            label: "Supplier returns",
            content: (
              <StatusOrderPage
                hideHeader
                queryKey={queryKeys.rso.list({ deliveryManId, category: "delivered" })}
                queryFn={rsoApi.list}
                category="delivered"
                extraFilter={(o) => mine(o.delivery_man_id)}
                getId={(o) => o.id}
                cardLines={(o) => [
                  { label: "Supplier", value: o.supplierId },
                  { label: "Product", value: o.product_id },
                  { label: "Delivered", value: o.delivered_date_time },
                ]}
                emptyTitle="No completed supplier returns yet"
              />
            ),
          },
        ]}
      />
    </div>
  );
}
