// Single source of truth for the four order stages, shared by the hero's
// 3D truck journey and the plain-text lifecycle recap further down the
// page, so the two never drift out of sync with each other.
export const LIFECYCLE = [
  { status: "pending", label: "Placed" },
  { status: "approved", label: "Approved" },
  { status: "shipped", label: "In transit" },
  { status: "delivered", label: "Delivered" },
] as const;

// The last stage index, derived here so the hero can drive its scroll/pill
// math without statically importing the Three.js scene module (which would
// pull all of three.js/R3F into the main bundle and defeat the scene's lazy
// chunk). The scene asserts its own ROAD_POINTS stay in sync with this.
export const MAX_T = LIFECYCLE.length - 1;
