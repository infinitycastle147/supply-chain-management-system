import { PageHeader } from "@/components/patterns/page-header";
import { OrderTypeTabs } from "@/components/patterns/order-workflow/order-type-tabs";
import { OrderStatusActions } from "@/components/patterns/order-workflow/order-status-actions";
import { StatusOrderPage } from "@/features/shared/order-workflow/StatusOrderPage";
import { useWManagerWarehouse } from "@/features/wmanager/useWManagerWarehouse";
import { supplyOrderApi } from "@/lib/api/supply-order.api";
import { rsoApi } from "@/lib/api/rso.api";
import { queryKeys } from "@/lib/query/keys";
import type { StatusCategory } from "@/lib/status-colors";

const CATEGORY_COPY: Record<StatusCategory, { title: string; description: string }> = {
  pending: {
    title: "Pending",
    description: "Stock requests awaiting supplier approval.",
  },
  "in-transit": {
    title: "In transit",
    description: "Approved and on the way from the supplier.",
  },
  delivered: {
    title: "Completed",
    description: "Arrived at this warehouse.",
  },
  cancelled: {
    title: "Cancelled",
    description: "Rejected or cancelled requests.",
  },
};

// One component behind all 4 of WManager's non-Home nav items (Pending/In
// transit/Completed/Cancelled) — each route just passes a different
// StatusCategory. Two tabs inside because a warehouse's supplier-facing
// work is genuinely two order types (restock requests + returns to
// supplier), the same split Supplier's mirrored pages use.
export function WManagerOrders({ category }: { category: StatusCategory }) {
  const { warehouseId, isLoading } = useWManagerWarehouse();
  const copy = CATEGORY_COPY[category];

  return (
    <div>
      <PageHeader eyebrow="Warehouse Manager · Orders" title={copy.title} description={copy.description} />
      {isLoading || !warehouseId ? null : (
        <OrderTypeTabs
          tabs={[
            {
              value: "supply",
              label: "Supply requests",
              content: (
                <StatusOrderPage
                  hideHeader
                  queryKey={queryKeys.supplyOrder.list({ warehouseId, category })}
                  queryFn={supplyOrderApi.list}
                  category={category}
                  extraFilter={(item) => item.warehouse_id === warehouseId}
                  getId={(item) => item.id}
                  cardLines={(item) => [
                    { label: "Product", value: item.product_id },
                    { label: "Qty", value: item.quantity },
                    { label: "Amount", value: `₹${item.total_amount}` },
                    { label: "Date", value: item.date_time },
                  ]}
                  emptyTitle={`No ${copy.title.toLowerCase()} supply requests`}
                  renderDetailActions={
                    category === "pending"
                      ? (item, close) => (
                          <OrderStatusActions
                            id={item.id}
                            actions={[{ label: "Cancel request", status: "cancel", variant: "outline", destructive: true }]}
                            setStatus={supplyOrderApi.setStatus}
                            queryKey={queryKeys.supplyOrder.all}
                            close={close}
                          />
                        )
                      : undefined
                  }
                />
              ),
            },
            {
              value: "returns",
              label: "Returns to supplier",
              content: (
                <StatusOrderPage
                  hideHeader
                  queryKey={queryKeys.rso.list({ warehouseId, category })}
                  queryFn={rsoApi.list}
                  category={category}
                  extraFilter={(item) => item.warehouse_id === warehouseId}
                  getId={(item) => item.id}
                  cardLines={(item) => [
                    { label: "Product", value: item.product_id },
                    { label: "Qty", value: item.quantity },
                    { label: "Refund", value: `₹${item.refund_amount}` },
                    { label: "Date", value: item.date_time },
                  ]}
                  emptyTitle={`No ${copy.title.toLowerCase()} returns`}
                  renderDetailActions={
                    category === "pending"
                      ? (item, close) => (
                          <OrderStatusActions
                            id={item.id}
                            actions={[{ label: "Cancel request", status: "cancel", variant: "outline", destructive: true }]}
                            setStatus={rsoApi.setStatus}
                            queryKey={queryKeys.rso.all}
                            close={close}
                          />
                        )
                      : undefined
                  }
                />
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
