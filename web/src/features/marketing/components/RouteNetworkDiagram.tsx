// The landing hero's centerpiece: a literal warehouse-network map instead of
// decorative 3D — nodes are warehouses/stops, dashed lines are routes, colored
// and animated with the app's own status tokens (the same ones every order's
// status rail already uses). Grounded in the real product, not an abstract
// shape. Animation respects prefers-reduced-motion via the global rule in
// index.css (animation-duration is forced near-zero there).
interface Edge {
  d: string;
  status: "pending" | "in-transit" | "delivered";
}

const EDGES: Edge[] = [
  { d: "M170,170 Q255,110 340,80", status: "in-transit" },
  { d: "M170,170 Q310,150 440,170", status: "delivered" },
  { d: "M170,170 Q280,230 360,270", status: "pending" },
  { d: "M170,170 Q130,230 90,270", status: "in-transit" },
  { d: "M170,170 Q125,115 90,70", status: "pending" },
  { d: "M340,80 Q400,120 440,170", status: "delivered" },
];

const STATUS_STROKE: Record<Edge["status"], string> = {
  pending: "stroke-status-pending",
  "in-transit": "stroke-status-in-transit",
  delivered: "stroke-status-delivered",
};

const NODES = [
  { cx: 170, cy: 170, r: 11, hub: true },
  { cx: 340, cy: 80, r: 7 },
  { cx: 440, cy: 170, r: 7 },
  { cx: 360, cy: 270, r: 7 },
  { cx: 90, cy: 270, r: 7 },
  { cx: 90, cy: 70, r: 7 },
];

export function RouteNetworkDiagram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 340"
      className={className}
      role="img"
      aria-label="Diagram of warehouses connected by delivery routes, colored by status"
    >
      {EDGES.map((edge, i) => (
        <path
          key={i}
          d={edge.d}
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray="6 6"
          className={`${STATUS_STROKE[edge.status]} animate-route-flow opacity-70`}
        />
      ))}
      {NODES.map((node, i) => (
        <circle
          key={i}
          cx={node.cx}
          cy={node.cy}
          r={node.r}
          className={node.hub ? "fill-sidebar-accent-foreground" : "fill-sidebar-foreground/70"}
        />
      ))}
    </svg>
  );
}
