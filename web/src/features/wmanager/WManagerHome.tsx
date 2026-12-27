import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PageHeader } from "@/components/patterns/page-header";
import { ErrorState } from "@/components/patterns/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/patterns/data-table/data-table";
import { DataTableColumnHeader } from "@/components/patterns/data-table/column-header";
import { EmptyState } from "@/components/patterns/empty-state";
import { OrderSummaryCard } from "@/components/patterns/order-workflow/order-summary-card";
import { RequestStockDialog } from "@/features/wmanager/RequestStockDialog";
import { useWManagerWarehouse } from "@/features/wmanager/useWManagerWarehouse";
import { supplyOrderApi } from "@/lib/api/supply-order.api";
import { queryKeys } from "@/lib/query/keys";
import { categoryOf } from "@/lib/status-colors";

interface InventoryRow {
  productId: string;
  quantity: number;
  lowerLimit: number;
  higherLimit: number;
  low: boolean;
}

const inventoryColumns: ColumnDef<InventoryRow>[] = [
  {
    accessorKey: "productId",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
    cell: ({ row }) => <span className="code">{row.original.productId}</span>,
  },
  {
    accessorKey: "quantity",
    header: ({ column }) => <DataTableColumnHeader column={column} title="On hand" />,
    meta: { align: "right" },
    cell: ({ row }) => (
      <span className={row.original.low ? "font-medium text-status-cancelled-fg" : undefined}>
        {row.original.quantity}
      </span>
    ),
  },
  {
    accessorKey: "lowerLimit",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Reorder below" />,
    meta: { align: "right" },
  },
  {
    accessorKey: "higherLimit",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Capacity" />,
    meta: { align: "right" },
  },
];

export function WManagerHome() {
  const navigate = useNavigate();
  const { warehouse, warehouseId, isLoading, isError, error, refetch } = useWManagerWarehouse();

  const { data: supplyOrders } = useQuery({
    queryKey: queryKeys.supplyOrder.list({ warehouseId }),
    queryFn: supplyOrderApi.list,
    enabled: Boolean(warehouseId),
  });

  if (isError) {
    return (
      <div>
        <PageHeader eyebrow="Warehouse Manager" title="Home" />
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      </div>
    );
  }

  const myOrders = (supplyOrders ?? []).filter((o) => o.warehouse_id === warehouseId);
  const openRequests = myOrders.filter((o) => {
    const c = categoryOf(o.status);
    return c === "pending" || c === "in-transit";
  });
  const recent = [...myOrders].reverse().slice(0, 5);

  const inventory: InventoryRow[] = (warehouse?.product_ids ?? []).map((productId, i) => {
    const quantity = Number(warehouse?.quantities?.[i] ?? 0);
    const lowerLimit = Number(warehouse?.lowerLimits?.[i] ?? 0);
    const higherLimit = Number(warehouse?.higherLimits?.[i] ?? 0);
    return { productId, quantity, lowerLimit, higherLimit, low: quantity < lowerLimit };
  });
  const lowStockCount = inventory.filter((row) => row.low).length;

  return (
    <div>
      <PageHeader
        eyebrow="Warehouse Manager"
        title={warehouse?.name ?? "Home"}
        description="This warehouse's stock levels and supplier requests."
        actions={
          <>
            {warehouse?.status ? (
              <Badge variant="outline" className="capitalize">
                {warehouse.status}
              </Badge>
            ) : null}
            {warehouseId ? <RequestStockDialog warehouseId={warehouseId} /> : null}
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <CardTitle>Inventory</CardTitle>
            <span className="field-label text-muted-foreground">
              {inventory.length} product{inventory.length === 1 ? "" : "s"}
              {lowStockCount > 0 ? (
                <span className="text-status-cancelled-fg"> · {lowStockCount} low stock</span>
              ) : null}
            </span>
          </CardHeader>
          <CardContent className="pt-4">
            <DataTable
              columns={inventoryColumns}
              data={inventory}
              isLoading={isLoading}
              filterColumn="productId"
              filterPlaceholder="Search by product id..."
              emptyTitle="No products stocked here yet"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div className="flex items-center gap-2">
              <CardTitle>Recent requests</CardTitle>
              {openRequests.length > 0 ? (
                <span className="field-label text-muted-foreground">{openRequests.length} open</span>
              ) : null}
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/wmanager/pending">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {recent.length === 0 ? (
              <EmptyState title="No requests yet" description="Stock requests you send to suppliers show up here." />
            ) : (
              recent.map((order) => (
                <OrderSummaryCard
                  key={order.id}
                  id={order.id}
                  status={order.status}
                  lines={[
                    { label: "Product", value: order.product_id },
                    { label: "Qty", value: order.quantity },
                  ]}
                  onClick={() => navigate("/wmanager/pending")}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
