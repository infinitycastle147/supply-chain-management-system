// Single source of truth for the four order stages, shared by the hero's
// 3D truck journey and the plain-text lifecycle recap further down the
// page, so the two never drift out of sync with each other.
export const LIFECYCLE = [
  { status: "pending", label: "Placed" },
  { status: "approved", label: "Approved" },
  { status: "shipped", label: "In transit" },
  { status: "delivered", label: "Delivered" },
] as const;
