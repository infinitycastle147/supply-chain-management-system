import type { ReactNode } from "react";
import type { QueryKey } from "@tanstack/react-query";
import { StatusOrderPage } from "@/features/shared/order-workflow/StatusOrderPage";
import { AcceptDeliveryAction } from "@/components/patterns/order-workflow/accept-delivery-action";
import { OrderStatusActions } from "@/components/patterns/order-workflow/order-status-actions";

interface DeliveryQueuePaneProps<T extends { id: string; status: string; delivery_man_id: string }> {
  queryKey: QueryKey;
  queryFn: () => Promise<T[]>;
  /** Not yet claimed by anyone, and eligible for this delivery man to accept. */
  isUnassignedAvailable: (item: T) => boolean;
  /** Already claimed by this delivery man and in progress (not yet delivered). */
  isMineInProgress: (item: T) => boolean;
  cardLines: (item: T) => { label: string; value: ReactNode }[];
  assign: (deliveryManId: string, id: string) => Promise<unknown>;
  setStatus: (id: string, status: string) => Promise<unknown>;
  deliveryManId: string;
  deliverymanQueryKey: QueryKey;
  isAvailable: boolean;
  emptyTitle: string;
}

// The one pane every Pending/Returns tab is built from: a job is either
// unclaimed (show Accept) or already mine and in progress (show Mark
// delivered) — everything else (someone else's job, or already delivered)
// drops out of the list entirely. Wraps StatusOrderPage with no `category`,
// since "unassigned or mine" isn't a single status category.
export function DeliveryQueuePane<T extends { id: string; status: string; delivery_man_id: string }>({
  queryKey,
  queryFn,
  isUnassignedAvailable,
  isMineInProgress,
  cardLines,
  assign,
  setStatus,
  deliveryManId,
  deliverymanQueryKey,
  isAvailable,
  emptyTitle,
}: DeliveryQueuePaneProps<T>) {
  return (
    <StatusOrderPage<T>
      hideHeader
      queryKey={queryKey}
      queryFn={queryFn}
      extraFilter={(item) => isUnassignedAvailable(item) || isMineInProgress(item)}
      getId={(item) => item.id}
      cardLines={cardLines}
      emptyTitle={emptyTitle}
      renderDetailActions={(item, close) =>
        isMineInProgress(item) ? (
          <OrderStatusActions
            id={item.id}
            actions={[{ label: "Mark delivered", status: "delivered" }]}
            setStatus={setStatus}
            queryKey={queryKey}
            close={close}
          />
        ) : (
          <AcceptDeliveryAction
            id={item.id}
            deliveryManId={deliveryManId}
            assign={assign}
            queryKey={queryKey}
            deliverymanQueryKey={deliverymanQueryKey}
            close={close}
            disabled={!isAvailable}
            disabledReason="Mark yourself available before accepting a job"
          />
        )
      }
    />
  );
}
