import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PageHeader } from "@/components/patterns/page-header";
import { DataTable } from "@/components/patterns/data-table/data-table";
import { DataTableColumnHeader } from "@/components/patterns/data-table/column-header";
import { warehouseApi } from "@/lib/api/warehouse.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";
import type { WareHouse } from "@/lib/types/warehouse";

const columns: ColumnDef<WareHouse>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
    cell: ({ row }) => (
      <Link to={`/admin/warehouses/${row.original.id}`} className="font-medium hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  {
    accessorKey: "address",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Address" />,
  },
  {
    accessorKey: "pincode",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Pincode" />,
  },
  {
    accessorKey: "manager_id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Manager" />,
  },
  {
    accessorKey: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
  },
];

export function WarehouseList() {
  const { data, isLoading, isError, error, refetch } = useQuery<WareHouse[], ApiError>({
    queryKey: queryKeys.warehouse.list(),
    queryFn: warehouseApi.list,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Warehouses"
        title="Warehouses"
        description="Every warehouse in the network."
      />
      <DataTable
        columns={columns}
        data={data ?? []}
        filterColumn="name"
        filterPlaceholder="Search by name..."
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        emptyTitle="No warehouses yet"
      />
    </div>
  );
}
