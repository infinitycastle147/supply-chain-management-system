import { PageHeader } from "@/components/patterns/page-header";
import { OrderTypeTabs } from "@/components/patterns/order-workflow/order-type-tabs";
import { StatusOrderPage } from "@/features/shared/order-workflow/StatusOrderPage";
import { RequestTransferDialog } from "@/features/wmanager/RequestTransferDialog";
import { useWManagerWarehouse } from "@/features/wmanager/useWManagerWarehouse";
import { warehouseApi } from "@/lib/api/warehouse.api";
import { w2wOrderApi } from "@/lib/api/w2w-order.api";
import { queryKeys } from "@/lib/query/keys";

// No legacy equivalent for this screen — neither of the two retired
// frontends ever gave a warehouse manager visibility into warehouse-to-
// warehouse transfers (only admin and the delivery man could see them).
// This closes that standing gap rather than restoring a lost feature.
export function WManagerTransfers() {
  const { warehouseId, isLoading } = useWManagerWarehouse();

  return (
    <div>
      <PageHeader
        eyebrow="Warehouse Manager · Transfers"
        title="Transfers"
        description="Stock moving between this warehouse and the rest of the network."
        actions={warehouseId ? <RequestTransferDialog warehouseId={warehouseId} /> : null}
      />
      {isLoading || !warehouseId ? null : (
        <OrderTypeTabs
          tabs={[
            {
              value: "incoming",
              label: "Incoming",
              content: (
                <StatusOrderPage
                  hideHeader
                  queryKey={queryKeys.w2wOrder.list({ warehouseId, direction: "incoming" })}
                  queryFn={() => warehouseApi.w2wOrders(warehouseId)}
                  getId={(item) => item.id}
                  cardLines={(item) => [
                    { label: "From", value: item.s_warehouse_id },
                    { label: "Product", value: item.product_id },
                    { label: "Qty", value: item.quantity },
                    { label: "Date", value: item.date_time },
                  ]}
                  emptyTitle="No incoming transfers"
                  emptyDescription="Transfers other warehouses send here show up in this list."
                />
              ),
            },
            {
              value: "outgoing",
              label: "Outgoing",
              content: (
                <StatusOrderPage
                  hideHeader
                  queryKey={queryKeys.w2wOrder.list({ warehouseId, direction: "outgoing" })}
                  queryFn={w2wOrderApi.list}
                  extraFilter={(item) => item.s_warehouse_id === warehouseId}
                  getId={(item) => item.id}
                  cardLines={(item) => [
                    { label: "To", value: item.warehouseId },
                    { label: "Product", value: item.product_id },
                    { label: "Qty", value: item.quantity },
                    { label: "Date", value: item.date_time },
                  ]}
                  emptyTitle="No outgoing transfers"
                  emptyDescription="Stock this warehouse is sending elsewhere shows up in this list."
                />
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
