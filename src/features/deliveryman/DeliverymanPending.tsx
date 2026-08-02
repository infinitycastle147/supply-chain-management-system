import { PageHeader } from "@/components/patterns/page-header";
import { OrderTypeTabs } from "@/components/patterns/order-workflow/order-type-tabs";
import { DeliveryQueuePane } from "@/features/deliveryman/DeliveryQueuePane";
import { useDeliverymanScope } from "@/features/deliveryman/useDeliverymanScope";
import { orderApi } from "@/lib/api/order.api";
import { w2wOrderApi } from "@/lib/api/w2w-order.api";
import { supplyOrderApi } from "@/lib/api/supply-order.api";
import { queryKeys } from "@/lib/query/keys";

// Pending = the "forward" jobs: deliver a customer order, move stock
// between warehouses, or bring a supply order in from a supplier. Each tab
// shows unclaimed jobs (Accept) plus whatever this delivery man already
// has in progress (Mark delivered) — see DeliveryQueuePane.
export function DeliverymanPending() {
  const { deliveryManId, warehouseId, isAvailable, deliverymanQueryKey, isLoading } = useDeliverymanScope();

  return (
    <div>
      <PageHeader
        eyebrow="Delivery Man"
        title="Pending"
        description="Jobs open to accept, plus anything you're already carrying."
      />
      {isLoading || !warehouseId ? null : (
        <OrderTypeTabs
          tabs={[
            {
              value: "orders",
              label: "Customer orders",
              content: (
                <DeliveryQueuePane
                  queryKey={queryKeys.order.list({ warehouseId, scope: "deliveryman-pending" })}
                  queryFn={orderApi.list}
                  isUnassignedAvailable={(o) => o.status === "pending" && !o.delivery_man_id && o.warehouseId === warehouseId}
                  isMineInProgress={(o) => o.delivery_man_id === deliveryManId && o.status === "shipped"}
                  cardLines={(o) => [
                    { label: "Customer", value: o.customerId },
                    { label: "Product", value: o.product_id },
                    { label: "Qty", value: o.quantity },
                  ]}
                  assign={orderApi.assign}
                  setStatus={orderApi.setStatus}
                  deliveryManId={deliveryManId}
                  deliverymanQueryKey={deliverymanQueryKey}
                  isAvailable={isAvailable}
                  emptyTitle="No customer orders to deliver right now"
                />
              ),
            },
            {
              value: "transfers",
              label: "Warehouse transfers",
              content: (
                <DeliveryQueuePane
                  queryKey={queryKeys.w2wOrder.list({ warehouseId, scope: "deliveryman-pending" })}
                  queryFn={w2wOrderApi.list}
                  isUnassignedAvailable={(o) =>
                    o.status === "pending" &&
                    !o.delivery_man_id &&
                    (o.s_warehouse_id === warehouseId || o.warehouseId === warehouseId)
                  }
                  isMineInProgress={(o) => o.delivery_man_id === deliveryManId && o.status === "shipped"}
                  cardLines={(o) => [
                    { label: "From", value: o.s_warehouse_id },
                    { label: "To", value: o.warehouseId },
                    { label: "Product", value: o.product_id },
                  ]}
                  assign={w2wOrderApi.assign}
                  setStatus={w2wOrderApi.setStatus}
                  deliveryManId={deliveryManId}
                  deliverymanQueryKey={deliverymanQueryKey}
                  isAvailable={isAvailable}
                  emptyTitle="No warehouse transfers right now"
                />
              ),
            },
            {
              value: "supply",
              label: "Supply pickups",
              content: (
                <DeliveryQueuePane
                  queryKey={queryKeys.supplyOrder.list({ warehouseId, scope: "deliveryman-pending" })}
                  queryFn={supplyOrderApi.list}
                  isUnassignedAvailable={(o) =>
                    o.status === "approved" && !o.isdelivery_man_Available && o.warehouse_id === warehouseId
                  }
                  isMineInProgress={(o) =>
                    o.delivery_man_id === deliveryManId && o.isdelivery_man_Available && o.status === "approved"
                  }
                  cardLines={(o) => [
                    { label: "Supplier", value: o.supplierId },
                    { label: "Product", value: o.product_id },
                    { label: "Qty", value: o.quantity },
                  ]}
                  assign={supplyOrderApi.assign}
                  setStatus={supplyOrderApi.setStatus}
                  deliveryManId={deliveryManId}
                  deliverymanQueryKey={deliverymanQueryKey}
                  isAvailable={isAvailable}
                  emptyTitle="No supply pickups right now"
                />
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
