import { Link } from "react-router-dom";
import { PageHeader } from "@/components/patterns/page-header";
import { Button } from "@/components/ui/button";
import { OrderStatusActions } from "@/components/patterns/order-workflow/order-status-actions";
import { StatusOrderPage } from "@/features/shared/order-workflow/StatusOrderPage";
import { useAuthStore } from "@/lib/auth/auth-store";
import { customerApi } from "@/lib/api/customer.api";
import { orderApi } from "@/lib/api/order.api";
import { queryKeys } from "@/lib/query/keys";

export function MyOrders() {
  const customerId = useAuthStore((state) => state.session?.userId ?? "");

  return (
    <div>
      <PageHeader eyebrow="Customer" title="My orders" description="Every order you've placed, and where it stands." />
      <StatusOrderPage
        hideHeader
        queryKey={queryKeys.order.list({ customerId })}
        queryFn={() => customerApi.orders(customerId)}
        getId={(o) => o.id}
        cardLines={(o) => [
          { label: "Product", value: o.product_id },
          { label: "Qty", value: o.quantity },
          { label: "Amount", value: `₹${o.total_amount}` },
          { label: "Date", value: o.date_time },
        ]}
        emptyTitle="No orders yet"
        emptyDescription="Products you order will show up here."
        renderDetailActions={(item, close) => {
          if (item.status === "pending") {
            return (
              <OrderStatusActions
                id={item.id}
                actions={[{ label: "Cancel order", status: "cancel", variant: "outline", destructive: true }]}
                setStatus={orderApi.setStatus}
                queryKey={queryKeys.order.all}
                close={close}
              />
            );
          }
          if (item.status === "delivered") {
            return (
              <Button asChild variant="outline" onClick={close}>
                <Link to={`/customer/returns?orderId=${item.id}`}>Request a return</Link>
              </Button>
            );
          }
          return undefined;
        }}
      />
    </div>
  );
}
