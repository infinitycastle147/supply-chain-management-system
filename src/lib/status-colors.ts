// Single source of truth mapping the backend's raw status strings
// (confirmed via IMS_BackEnd's OrderService/SupplyOrderService: "pending",
// "approved", "shipped", "delivered", "cancel", "rejected", "returned")
// to one of 4 visual categories, used consistently across badges, table
// row accents, StatCards, and chart series.

export type StatusCategory = "pending" | "in-transit" | "delivered" | "cancelled";

export const STATUS_CATEGORY: Record<string, StatusCategory> = {
  pending: "pending",
  approved: "in-transit",
  shipped: "in-transit",
  delivered: "delivered",
  cancel: "cancelled",
  rejected: "cancelled",
  returned: "cancelled",
};

export const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  shipped: "In transit",
  delivered: "Delivered",
  cancel: "Cancelled",
  rejected: "Rejected",
  returned: "Returned",
};

// Each category resolves to three classes, because one color can't do all
// three jobs at an accessible contrast:
//   mark — the saturated color, for rails, dots and chart series
//   text — darkened so it holds 4.5:1 against its own tint
//   bg   — the tint
export interface StatusClasses {
  text: string;
  bg: string;
  mark: string;
}

export const CATEGORY_CLASSES: Record<StatusCategory, StatusClasses> = {
  pending: {
    text: "text-status-pending-fg",
    bg: "bg-status-pending-bg",
    mark: "bg-status-pending",
  },
  "in-transit": {
    text: "text-status-in-transit-fg",
    bg: "bg-status-in-transit-bg",
    mark: "bg-status-in-transit",
  },
  delivered: {
    text: "text-status-delivered-fg",
    bg: "bg-status-delivered-bg",
    mark: "bg-status-delivered",
  },
  cancelled: {
    text: "text-status-cancelled-fg",
    bg: "bg-status-cancelled-bg",
    mark: "bg-status-cancelled",
  },
};

export function categoryOf(status: string): StatusCategory {
  return STATUS_CATEGORY[status] ?? "pending";
}

export function labelOf(status: string): string {
  return STATUS_LABEL[status] ?? status;
}

export function statusClasses(status: string): StatusClasses {
  return CATEGORY_CLASSES[categoryOf(status)];
}

// The status rail — the app's signature. Any surface that represents a record
// with a status (card, table row, list item) carries a 3px edge in this color,
// so the mix of work in a list is readable before a single word is.
//
// Two forms, because the rail is drawn two ways: as an absolutely-positioned
// element inside a Card, and as a left border on a table row.
export function statusRail(status: string): string {
  return CATEGORY_CLASSES[categoryOf(status)].mark;
}

const RAIL_BORDER: Record<StatusCategory, string> = {
  pending: "border-l-status-pending",
  "in-transit": "border-l-status-in-transit",
  delivered: "border-l-status-delivered",
  cancelled: "border-l-status-cancelled",
};

export function statusRailBorder(status: string): string {
  return RAIL_BORDER[categoryOf(status)];
}
