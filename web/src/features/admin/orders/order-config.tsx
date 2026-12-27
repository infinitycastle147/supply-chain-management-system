import { Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/patterns/data-table/column-header";
import { StatusBadge } from "@/components/patterns/status-badge";
import { orderApi } from "@/lib/api/order.api";
import { returnOrderApi } from "@/lib/api/return-order.api";
import { supplyOrderApi } from "@/lib/api/supply-order.api";
import { rsoApi } from "@/lib/api/rso.api";
import { w2wOrderApi } from "@/lib/api/w2w-order.api";

const idColumn = <T extends { id: string; status: string }>(orderType: string): ColumnDef<T> => ({
  accessorKey: "id",
  header: ({ column }) => <DataTableColumnHeader column={column} title="Order Id" />,
  cell: ({ row }) => (
    <Link to={`/admin/orders/${orderType}/${row.original.id}`} className="font-medium hover:underline">
      {row.original.id}
    </Link>
  ),
});

const statusColumn = <T extends { status: string }>(): ColumnDef<T> => ({
  accessorKey: "status",
  header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
  cell: ({ row }) => <StatusBadge status={row.original.status} />,
});

const textColumn = <T,>(key: keyof T & string, title: string): ColumnDef<T> => ({
  accessorKey: key,
  header: ({ column }) => <DataTableColumnHeader column={column} title={title} />,
});

// Money is right-aligned so the digits line up on the decimal — with the
// tabular figures table cells already use, a column of amounts becomes
// scannable rather than ragged.
const moneyColumn = <T,>(key: keyof T & string, title: string): ColumnDef<T> => ({
  accessorKey: key,
  header: ({ column }) => <DataTableColumnHeader column={column} title={title} />,
  meta: { align: "right" },
});

export const orderConfig = {
  order: {
    type: "order",
    label: "Customer Orders",
    api: orderApi,
    columns: [
      idColumn("order"),
      textColumn("customerId", "Customer"),
      textColumn("warehouseId", "Warehouse"),
      moneyColumn("total_amount", "Amount"),
      statusColumn(),
      textColumn("date_time", "Date"),
    ],
  },
  "return-order": {
    type: "return-order",
    label: "Return Orders",
    api: returnOrderApi,
    columns: [
      idColumn("return-order"),
      textColumn("customerId", "Customer"),
      textColumn("warehouseId", "Warehouse"),
      moneyColumn("refund_amount", "Refund"),
      statusColumn(),
      textColumn("date_time", "Date"),
    ],
  },
  "supply-order": {
    type: "supply-order",
    label: "Supply Orders",
    api: supplyOrderApi,
    columns: [
      idColumn("supply-order"),
      textColumn("supplierId", "Supplier"),
      textColumn("warehouse_id", "Warehouse"),
      moneyColumn("total_amount", "Amount"),
      statusColumn(),
      textColumn("date_time", "Date"),
    ],
  },
  "return-supply-order": {
    type: "return-supply-order",
    label: "Return Supply Orders",
    api: rsoApi,
    columns: [
      idColumn("return-supply-order"),
      textColumn("supplierId", "Supplier"),
      textColumn("warehouse_id", "Warehouse"),
      moneyColumn("refund_amount", "Refund"),
      statusColumn(),
      textColumn("date_time", "Date"),
    ],
  },
  "w2w-order": {
    type: "w2w-order",
    label: "Warehouse-to-Warehouse",
    api: w2wOrderApi,
    columns: [
      idColumn("w2w-order"),
      textColumn("s_warehouse_id", "From Warehouse"),
      textColumn("warehouseId", "To Warehouse"),
      moneyColumn("total_amount", "Amount"),
      statusColumn(),
      textColumn("date_time", "Date"),
    ],
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} satisfies Record<string, { type: string; label: string; api: any; columns: ColumnDef<any>[] }>;

export type OrderType = keyof typeof orderConfig;

export interface OrderApi {
  list: () => Promise<Record<string, unknown>[]>;
  get: (id: string) => Promise<Record<string, unknown>>;
  setStatus: (id: string, status: string) => Promise<unknown>;
}

export function getOrderApi(type: OrderType): OrderApi {
  return orderConfig[type].api as unknown as OrderApi;
}
