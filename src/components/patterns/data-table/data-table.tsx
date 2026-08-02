import { useState, type ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type RowData,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { AlignJustify, ChevronLeft, ChevronRight, Rows3, Search, SlidersHorizontal } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/patterns/empty-state";
import { ErrorState } from "@/components/patterns/error-state";
import { TableSkeleton } from "@/components/patterns/table-skeleton";
import { cn } from "@/lib/utils";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  filterColumn?: string;
  filterPlaceholder?: string;
  toolbarActions?: ReactNode;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  /**
   * Returns a `border-l-*` class for a row's status rail — see
   * `statusRailBorder` in lib/status-colors. Rows that return nothing get a
   * transparent rail of the same width, so nothing shifts between them.
   */
  rowRail?: (row: TData) => string | undefined;
}

/**
 * Columns opt into right alignment with `meta: { align: "right" }`. Money and
 * counts belong on the right so digits line up on the decimal — with the
 * tabular figures the cells already use, a column of amounts becomes scannable
 * instead of ragged.
 */
declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: "left" | "right";
  }
}

const alignClass = (align?: "left" | "right") =>
  align === "right" ? "text-right tabular-nums" : undefined;

// One parametrized table replacing the three ~95%-identical
// data-table.jsx implementations in IMS_Admin (Employee/Orders/Product),
// which differed only in a hardcoded filter column and one hardcoded
// "Add" button.
export function DataTable<TData, TValue>({
  columns,
  data,
  filterColumn,
  filterPlaceholder = "Search...",
  toolbarActions,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  rowRail,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [density, setDensity] = useState<"comfortable" | "compact">("compact");

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    state: { sorting, columnFilters, columnVisibility },
  });

  const filterColumnObj = filterColumn ? table.getColumn(filterColumn) : undefined;
  const rowClass = density === "compact" ? "h-10" : "h-14";
  const cellClass = density === "compact" ? "py-1.5" : "py-3";

  const filteredCount = table.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize } = table.getState().pagination;
  const firstRow = filteredCount === 0 ? 0 : pageIndex * pageSize + 1;
  const lastRow = Math.min((pageIndex + 1) * pageSize, filteredCount);

  return (
    <div className="space-y-3">
      {/* The toolbar sits in a sunken well so the controls read as chrome
          attached to the table, not as another floating panel above it. */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-sunken p-2">
        {filterColumnObj ? (
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              name="table-filter"
              placeholder={filterPlaceholder}
              value={(filterColumnObj.getFilterValue() as string) ?? ""}
              onChange={(e) => filterColumnObj.setFilterValue(e.target.value)}
              className="h-8 pl-8"
            />
          </div>
        ) : null}

        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={density === "compact" ? "Use comfortable rows" : "Use compact rows"}
            title={density === "compact" ? "Comfortable rows" : "Compact rows"}
            onClick={() => setDensity((d) => (d === "compact" ? "comfortable" : "compact"))}
          >
            {density === "compact" ? <Rows3 /> : <AlignJustify />}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <SlidersHorizontal />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                    className="capitalize"
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {toolbarActions}
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton columns={columns.length} />
      ) : isError ? (
        <ErrorState message={errorMessage} onRetry={onRetry} />
      ) : data.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <Table containerClassName="max-h-[68vh] rounded-lg border border-border bg-card shadow-tile">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header, index) => (
                  <TableHead
                    key={header.id}
                    // The rail occupies the first cell's left edge, so the
                    // leading column is inset to match rows that carry one.
                    className={cn(
                      rowRail && index === 0 && "pl-4",
                      alignClass(header.column.columnDef.meta?.align),
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className={cn(
                  rowClass,
                  // Every row reserves the rail's width whether or not it has
                  // a status, so rows never shift width against each other.
                  rowRail && "border-l-[3px] border-l-transparent",
                  rowRail && rowRail(row.original),
                )}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      cellClass,
                      "numeric",
                      alignClass(cell.column.columnDef.meta?.align),
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">
          {firstRow}–{lastRow} of {filteredCount}
        </p>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
