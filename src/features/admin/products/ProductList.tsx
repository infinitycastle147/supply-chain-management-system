import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { PageHeader } from "@/components/patterns/page-header";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/patterns/data-table/data-table";
import { DataTableColumnHeader } from "@/components/patterns/data-table/column-header";
import { productApi } from "@/lib/api/product.api";
import { queryKeys } from "@/lib/query/keys";
import type { ApiError } from "@/lib/api/client";
import type { Product } from "@/lib/types/product";

const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
    cell: ({ row }) => (
      <Link to={`/admin/products/${row.original.id}`} className="font-medium hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  {
    accessorKey: "price",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Price" />,
    cell: ({ row }) => <span className="tabular-nums">₹{row.original.price}</span>,
  },
  {
    accessorKey: "whole_sale_price",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Wholesale Price" />,
    cell: ({ row }) => <span className="tabular-nums">₹{row.original.whole_sale_price}</span>,
  },
  {
    accessorKey: "tax",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tax %" />,
  },
  {
    accessorKey: "expiry_date",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Expiry" />,
  },
  {
    accessorKey: "supplierId",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Supplier" />,
  },
];

export function ProductList() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useQuery<Product[], ApiError>({
    queryKey: queryKeys.product.list(),
    queryFn: productApi.list,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Products"
        title="Products"
        description="The catalog across every supplier."
        actions={
          <Button onClick={() => navigate("/admin/products/new")}>
            <Plus className="size-4" />
            Add Product
          </Button>
        }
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
        emptyTitle="No products yet"
      />
    </div>
  );
}
