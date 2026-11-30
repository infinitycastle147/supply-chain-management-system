import type { ReactNode } from "react";
import type { QueryKey } from "@tanstack/react-query";
import { PageHeader } from "@/components/patterns/page-header";
import { OrderStatusList } from "@/components/patterns/order-workflow/order-status-list";
import { OrderSummaryCard } from "@/components/patterns/order-workflow/order-summary-card";
import { DetailFields } from "@/components/patterns/record-view/detail-fields";
import { StatusBadge } from "@/components/patterns/status-badge";
import type { RecordField } from "@/components/patterns/record-view/record-view";
import { categoryOf, type StatusCategory } from "@/lib/status-colors";

interface StatusOrderPageProps<T extends { status: string }> {
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Skip the PageHeader — for use as a tab pane inside a page that already has one. */
  hideHeader?: boolean;
  queryKey: QueryKey;
  queryFn: () => Promise<T[]>;
  /** Only items whose status resolves to this category are shown. Omit to show everything the fetcher returns. */
  category?: StatusCategory;
  /** Extra client-side predicate, applied after the category filter — e.g. scoping to one warehouse. */
  extraFilter?: (item: T) => boolean;
  getId: (item: T) => string;
  cardLines: (item: T) => { label: string; value: ReactNode }[];
  detailFields?: RecordField<T>[];
  /** Keys hidden from the detail dialog body — id/status are shown in the dialog title already. */
  excludeDetailKeys?: string[];
  renderDetailActions?: (item: T, close: () => void) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
}

// The one page shell every WManager/Supplier/DeliveryMan status bucket is
// built from: fetch, filter by status category (+ an optional extra scope
// predicate), render as OrderStatusList cards, open a RecordView-style
// detail dialog on click. See order-config.tsx's admin-side DataTable
// equivalent — this is the same "config drives one generic page" idea,
// applied to the card-list shape instead of the table shape.
export function StatusOrderPage<T extends { status: string }>({
  eyebrow,
  title,
  description,
  hideHeader,
  queryKey,
  queryFn,
  category,
  extraFilter,
  getId,
  cardLines,
  detailFields,
  excludeDetailKeys = ["id", "status"],
  renderDetailActions,
  emptyTitle,
  emptyDescription,
}: StatusOrderPageProps<T>) {
  async function filteredQueryFn() {
    const items = await queryFn();
    return items.filter((item) => {
      if (category && categoryOf(item.status) !== category) return false;
      if (extraFilter && !extraFilter(item)) return false;
      return true;
    });
  }

  return (
    <div>
      {hideHeader ? null : <PageHeader eyebrow={eyebrow} title={title ?? ""} description={description} />}
      <OrderStatusList<T>
        queryKey={queryKey}
        queryFn={filteredQueryFn}
        getId={getId}
        renderCard={(item, onView) => (
          <OrderSummaryCard id={getId(item)} status={item.status} lines={cardLines(item)} onClick={onView} />
        )}
        renderDetailTitle={(item) => (
          <span className="flex items-center gap-2.5">
            <span className="code">{getId(item)}</span>
            <StatusBadge status={item.status} />
          </span>
        )}
        renderDetail={(item) => (
          <DetailFields data={item} fields={detailFields} excludeKeys={excludeDetailKeys} />
        )}
        renderDetailActions={renderDetailActions}
        emptyTitle={emptyTitle ?? "Nothing here yet"}
        emptyDescription={emptyDescription}
      />
    </div>
  );
}
