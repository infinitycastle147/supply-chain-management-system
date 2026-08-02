import { useState, type ReactNode } from "react";
import { useQuery, type QueryKey } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/patterns/empty-state";
import { ErrorState } from "@/components/patterns/error-state";
import { TableSkeleton } from "@/components/patterns/table-skeleton";
import { OrderDetailDialog } from "@/components/patterns/order-workflow/order-detail-dialog";
import type { ApiError } from "@/lib/api/client";

interface OrderStatusListProps<T> {
  queryKey: QueryKey;
  queryFn: () => Promise<T[]>;
  getId: (item: T) => string;
  renderCard: (item: T, onView: () => void) => ReactNode;
  renderDetailTitle: (item: T) => ReactNode;
  renderDetail: (item: T) => ReactNode;
  renderDetailActions?: (item: T, close: () => void) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  pageSize?: number;
}

// One shared container for the "fetch a status-filtered order list, show
// summary cards, open a detail dialog on click" shape that WManager's
// Pending/MABDF/MABDT/Completed/Cancelled, Supplier's mirrored
// SABDF/SABDT/Completed/Cancelled, and Delivery Man's Pending/Completed/
// Return screens each reimplemented separately (in Semantic UI or MUI,
// with real copy-paste bugs like MABDF.jsx exporting itself as MABDT).
// The card/detail content genuinely differs per order type and per
// backend join, so those are render props — what's shared here is the
// fetch/loading/error/empty/pagination/dialog-open-state boilerplate.
export function OrderStatusList<T>({
  queryKey,
  queryFn,
  getId,
  renderCard,
  renderDetailTitle,
  renderDetail,
  renderDetailActions,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  pageSize = 6,
}: OrderStatusListProps<T>) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<T | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery<T[], ApiError>({
    queryKey,
    queryFn,
  });

  const items = data ?? [];
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = items.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  if (isLoading) {
    return <TableSkeleton columns={1} rows={pageSize} />;
  }

  if (isError) {
    return <ErrorState message={error?.message} onRetry={() => refetch()} />;
  }

  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {pageItems.map((item) => (
          <div key={getId(item)}>{renderCard(item, () => setSelected(item))}</div>
        ))}
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <p className="eyebrow">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      <OrderDetailDialog
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
        title={selected ? renderDetailTitle(selected) : null}
        footer={
          selected && renderDetailActions ? renderDetailActions(selected, () => setSelected(null)) : null
        }
      >
        {selected ? renderDetail(selected) : null}
      </OrderDetailDialog>
    </div>
  );
}
