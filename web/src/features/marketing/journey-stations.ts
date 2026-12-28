// Plain metadata for the one-route truck journey that threads the whole
// landing page — deliberately THREE-free so Landing.tsx (and the scroll hook)
// can import it without pulling three.js/R3F into the main bundle. The heavy
// route spline, camera keyframes and world live in the lazily-loaded
// JourneyCanvas, which asserts its own ROUTE_POINTS stay in sync with this.
//
// One station per section, in document order. `side` is which side of the
// frame the section's content card sits on; the camera pushes the truck to the
// opposite side so the two never fight for the same space.

export type StationSide = "left" | "right" | "center";

export type Station = {
  /** Stable id, also used as the data-journey-station value. */
  id: string;
  /** Which side the HTML content card sits on (truck goes opposite). */
  side: StationSide;
};

export const STATIONS: Station[] = [
  { id: "hero", side: "left" }, // Every order, all the way to the door
  { id: "offer", side: "right" }, // One order touches five people
  { id: "problem", side: "left" }, // In five different places
  { id: "milestones", side: "right" }, // Reliability at every milestone
  { id: "revenue", side: "left" }, // Revenue in one dashboard
  { id: "roles", side: "right" }, // Five roles, each its own console
  { id: "returns", side: "left" }, // Returns & transfers built in
  { id: "access", side: "right" }, // Your role decides what you see
  { id: "cta", side: "center" }, // Set up your console (arrival at the door)
];

export const STATION_COUNT = STATIONS.length;
export const LAST_STATION = STATION_COUNT - 1;
