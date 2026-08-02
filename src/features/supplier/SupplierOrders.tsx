import { PageHeader } from "@/components/patterns/page-header";
import { OrderTypeTabs } from "@/components/patterns/order-workflow/order-type-tabs";
import { StatusOrderPage } from "@/features/shared/order-workflow/StatusOrderPage";
import { useAuthStore } from "@/lib/auth/auth-store";
import { supplierApi } from "@/lib/api/supplier.api";
import { queryKeys } from "@/lib/query/keys";
import type { StatusCategory } from "@/lib/status-colors";

const CATEGORY_COPY: Record<StatusCategory, { title: string; description: string }> = {
  pending: { title: "Pending", description: "Requests awaiting your approval." },
  "in-transit": { title: "In transit", description: "Approved and moving to the warehouse." },
  delivered: { title: "Completed", description: "Arrived at the warehouse." },
  cancelled: { title: "Cancelled", description: "Rejected or cancelled requests." },
};

// Mirrors WManagerOrders — same two-order-type-tabs-per-status-bucket shape,
// scoped to this supplier's own orders instead of one warehouse's.
export function SupplierOrders({ category }: { category: StatusCategory }) {
  const supplierId = useAuthStore((state) => state.session?.userId ?? "");
  const copy = CATEGORY_COPY[category];

  return (
    <div>
      <PageHeader eyebrow="Supplier · Orders" title={copy.title} description={copy.description} />
      <OrderTypeTabs
        tabs={[
          {
            value: "supply",
            label: "Supply orders",
            content: (
              <StatusOrderPage
                hideHeader
                queryKey={queryKeys.supplyOrder.list({ supplierId, category })}
                queryFn={() => supplierApi.supplyOrders(supplierId)}
                category={category}
                getId={(item) => item.id}
                cardLines={(item) => [
                  { label: "Product", value: item.product_id },
                  { label: "Qty", value: item.quantity },
                  { label: "Amount", value: `₹${item.total_amount}` },
                  { label: "Date", value: item.date_time },
                ]}
                emptyTitle={`No ${copy.title.toLowerCase()} supply orders`}
              />
            ),
          },
          {
            value: "returns",
            label: "Returns",
            content: (
              <StatusOrderPage
                hideHeader
                queryKey={queryKeys.rso.list({ supplierId, category })}
                queryFn={() => supplierApi.returnSupplyOrders(supplierId)}
                category={category}
                getId={(item) => item.id}
                cardLines={(item) => [
                  { label: "Product", value: item.product_id },
                  { label: "Qty", value: item.quantity },
                  { label: "Refund", value: `₹${item.refund_amount}` },
                  { label: "Date", value: item.date_time },
                ]}
                emptyTitle={`No ${copy.title.toLowerCase()} returns`}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
