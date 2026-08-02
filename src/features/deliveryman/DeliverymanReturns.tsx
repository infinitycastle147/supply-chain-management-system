import { PageHeader } from "@/components/patterns/page-header";
import { OrderTypeTabs } from "@/components/patterns/order-workflow/order-type-tabs";
import { DeliveryQueuePane } from "@/features/deliveryman/DeliveryQueuePane";
import { useDeliverymanScope } from "@/features/deliveryman/useDeliverymanScope";
import { returnOrderApi } from "@/lib/api/return-order.api";
import { rsoApi } from "@/lib/api/rso.api";
import { queryKeys } from "@/lib/query/keys";

// Returns = the "reverse" jobs: pick up a customer return and bring it to
// the warehouse, or take a warehouse return back to a supplier. Same
// unclaimed-vs-mine-in-progress shape as Pending, just the other 2 order
// types.
export function DeliverymanReturns() {
  const { deliveryManId, warehouseId, isAvailable, deliverymanQueryKey, isLoading } = useDeliverymanScope();

  return (
    <div>
      <PageHeader
        eyebrow="Delivery Man"
        title="Returns"
        description="Return pickups open to accept, plus anything already in progress."
      />
      {isLoading || !warehouseId ? null : (
        <OrderTypeTabs
          tabs={[
            {
              value: "customer",
              label: "Customer returns",
              content: (
                <DeliveryQueuePane
                  queryKey={queryKeys.returnOrder.list({ warehouseId, scope: "deliveryman-returns" })}
                  queryFn={returnOrderApi.list}
                  isUnassignedAvailable={(o) => o.status === "pending" && !o.delivery_man_id && o.warehouseId === warehouseId}
                  isMineInProgress={(o) => o.delivery_man_id === deliveryManId && o.status === "shipped"}
                  cardLines={(o) => [
                    { label: "Customer", value: o.customerId },
                    { label: "Product", value: o.product_id },
                    { label: "Reason", value: o.return_reason },
                  ]}
                  assign={returnOrderApi.assign}
                  setStatus={returnOrderApi.setStatus}
                  deliveryManId={deliveryManId}
                  deliverymanQueryKey={deliverymanQueryKey}
                  isAvailable={isAvailable}
                  emptyTitle="No customer returns right now"
                />
              ),
            },
            {
              value: "supplier",
              label: "Supplier returns",
              content: (
                <DeliveryQueuePane
                  queryKey={queryKeys.rso.list({ warehouseId, scope: "deliveryman-returns" })}
                  queryFn={rsoApi.list}
                  isUnassignedAvailable={(o) => o.status === "approved" && !o.delivery_man_id && o.warehouse_id === warehouseId}
                  isMineInProgress={(o) => o.delivery_man_id === deliveryManId && o.status === "shipped"}
                  cardLines={(o) => [
                    { label: "Supplier", value: o.supplierId },
                    { label: "Product", value: o.product_id },
                    { label: "Reason", value: o.return_reason },
                  ]}
                  assign={rsoApi.assign}
                  setStatus={rsoApi.setStatus}
                  deliveryManId={deliveryManId}
                  deliverymanQueryKey={deliverymanQueryKey}
                  isAvailable={isAvailable}
                  emptyTitle="No supplier returns right now"
                />
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
