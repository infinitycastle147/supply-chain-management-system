import { type RefObject, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { DispatchTruck } from "@/features/marketing/components/DispatchTruck";

/**
 * One waypoint per LIFECYCLE stage (see lifecycle.ts) — the road is a single
 * curve through all four, so scrubbing it by scroll position (see
 * use-scroll-progress.ts) moves the truck smoothly through real turns
 * instead of snapping between stops.
 */
const ROAD_POINTS: [number, number][] = [
  [-4.2, 1.4], // Placed
  [-1.3, 0.3], // Approved
  [1.6, -0.9], // In transit
  [4.4, -0.5], // Delivered
];
export const STAGE_COUNT = ROAD_POINTS.length;
export const MAX_T = STAGE_COUNT - 1;

const roadCurve = new THREE.CatmullRomCurve3(
  ROAD_POINTS.map(([x, z]) => new THREE.Vector3(x, 0.01, z)),
  false,
  "catmullrom",
  0.5,
);

// Every camera sits at the same distance from the truck, varying only its
// elevation and its azimuth OFFSET from the truck's own current heading
// (not a fixed world compass angle) — a fixed world azimuth only happened
// to frame the truck well at the exact segment direction it was tuned
// against; once heading is continuous (derived from the road curve's own
// tangent), a fixed azimuth drifts into a dead-on front or rear shot
// wherever the tangent and that world angle line up, hiding the cab
// behind the cargo box. An offset from heading keeps every stage a
// front-three-quarter view, whatever direction the truck is actually
// pointed.
const CAMERA_OFFSETS: { offsetDeg: number; elevationDeg: number; distance: number }[] = [
  { offsetDeg: 50, elevationDeg: 20, distance: 5.0 }, // Placed
  { offsetDeg: -60, elevationDeg: 16, distance: 5.0 }, // Approved
  { offsetDeg: 65, elevationDeg: 12, distance: 5.0 }, // In transit: low, dramatic
  { offsetDeg: -55, elevationDeg: 22, distance: 5.0 }, // Delivered
];

function lerp(a: number, b: number, f: number) {
  return a + (b - a) * f;
}

function cameraAngleAt(t: number) {
  const i = Math.min(Math.floor(t), CAMERA_OFFSETS.length - 2);
  const f = t - i;
  const a = CAMERA_OFFSETS[i];
  const b = CAMERA_OFFSETS[i + 1];
  return {
    offsetDeg: lerp(a.offsetDeg, b.offsetDeg, f),
    elevationDeg: lerp(a.elevationDeg, b.elevationDeg, f),
    distance: lerp(a.distance, b.distance, f),
  };
}

function headingDegAt(tangent: THREE.Vector3) {
  return THREE.MathUtils.radToDeg(Math.atan2(tangent.x, tangent.z));
}

const UP = new THREE.Vector3(0, 1, 0);
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();

/**
 * `screenBiasFraction` nudges the look target along the camera's own local
 * "right" axis (not a fixed world-space direction, which would point the
 * wrong way once azimuth rotates past 90°) — used on the full-bleed hero to
 * keep the truck clear of the text card overlaid on the left of the frame,
 * whatever angle that stage is shot from.
 */
function cameraPoseAt(
  t: number,
  truckPos: THREE.Vector3,
  headingDeg: number,
  {
    distanceScale = 1,
    screenBiasFraction = 0,
    verticalBiasFraction = 0,
    aspect = 1,
  }: {
    distanceScale?: number;
    screenBiasFraction?: number;
    verticalBiasFraction?: number;
    aspect?: number;
  } = {},
) {
  const { offsetDeg, elevationDeg, distance: baseDistance } = cameraAngleAt(t);
  const distance = baseDistance * distanceScale;
  const az = THREE.MathUtils.degToRad(headingDeg + offsetDeg);
  const el = THREE.MathUtils.degToRad(elevationDeg);
  const height = distance * Math.sin(el);
  const horizontal = distance * Math.cos(el);
  const look = new THREE.Vector3(truckPos.x, 0.5, truckPos.z);
  const eye = new THREE.Vector3(
    truckPos.x + horizontal * Math.sin(az),
    0.5 + height,
    truckPos.z + horizontal * Math.cos(az),
  );

  const vFov = THREE.MathUtils.degToRad(32);

  if (screenBiasFraction !== 0) {
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const biasWorldUnits = distance * Math.tan(hFov / 2) * screenBiasFraction;
    _forward.subVectors(look, eye).normalize();
    _right.crossVectors(_forward, UP).normalize();
    look.addScaledVector(_right, -biasWorldUnits);
  }

  // Looking higher than the truck pushes it lower on screen — on narrow
  // viewports the text card runs full-width above the scene instead of
  // beside it, so the truck needs headroom below it instead of to its
  // right.
  if (verticalBiasFraction !== 0) {
    look.y += distance * Math.tan(vFov / 2) * verticalBiasFraction;
  }

  return { eye, look };
}

const STAGE_HEX = {
  pending: "#94a1ac",
  "in-transit": "#e8850c",
  delivered: "#4f9570",
} as const;

const STAGE_CATEGORY: ("pending" | "in-transit" | "delivered")[] = [
  "pending",
  "in-transit",
  "in-transit",
  "delivered",
];

// Reads progressRef inside useFrame and mutates its own meshes directly —
// a plain prop computed at JSX-render time would never update, since
// nothing here re-renders on every scroll tick (see use-scroll-progress.ts).
function WaypointMarkers({
  progressRef,
  reducedMotion,
  staticStage,
}: {
  progressRef: RefObject<number>;
  reducedMotion: boolean;
  staticStage: number;
}) {
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(() => {
    const activeIndex = reducedMotion ? staticStage : Math.round(progressRef.current * MAX_T);
    ROAD_POINTS.forEach((_, i) => {
      const mesh = ringRefs.current[i];
      if (!mesh) return;
      const state = i < activeIndex ? "done" : i === activeIndex ? "active" : "upcoming";
      const color =
        state === "upcoming" ? "#c7cdd3" : state === "done" ? STAGE_HEX.delivered : STAGE_HEX[STAGE_CATEGORY[i]];
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.color.set(color);
      material.opacity = state === "upcoming" ? 0.5 : 1;
      const scale = state === "active" ? 1.3 : 1;
      mesh.scale.setScalar(scale);
    });
  });

  return (
    <>
      {ROAD_POINTS.map(([x, z], i) => (
        <mesh
          key={i}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
          position={[x, 0.02, z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.16, 0.22, 32]} />
          <meshBasicMaterial color="#c7cdd3" transparent opacity={0.5} />
        </mesh>
      ))}
    </>
  );
}

function Road() {
  const geometry = useMemo(() => new THREE.TubeGeometry(roadCurve, 64, 0.85, 8, false), []);
  return (
    <mesh geometry={geometry} scale={[1, 0.02, 1]} receiveShadow>
      <meshStandardMaterial color="#3a3f45" roughness={0.95} />
    </mesh>
  );
}

// Facing is derived from the curve's own tangent, not a per-stage lookup —
// it stays correct through every point on the turn, not just at the stops.
// Gotcha: Object3D.lookAt (unlike Camera.lookAt) points +Z at its argument,
// so the dummy sits at "ahead" and looks back at the truck's own position,
// which puts -Z (this model's front) facing forward along the tangent.
const _headingDummy = new THREE.Object3D();
const _ahead = new THREE.Vector3();

function Rig({ progressRef }: { progressRef: RefObject<number> }) {
  const truckRef = useRef<THREE.Group>(null);
  const cameraEye = useRef(new THREE.Vector3());
  const cameraLook = useRef(new THREE.Vector3());
  const prevT = useRef(0);
  const [isMoving, setIsMoving] = useState(false);
  const stillTimer = useRef(0);

  useFrame((state, delta) => {
    const t = progressRef.current * MAX_T;
    const u = THREE.MathUtils.clamp(t / MAX_T, 0, 1);
    const truck = truckRef.current;
    const point = roadCurve.getPointAt(u);

    const moving = Math.abs(t - prevT.current) > 0.0005;
    prevT.current = t;
    if (moving) {
      stillTimer.current = 0;
      if (!isMoving) setIsMoving(true);
    } else {
      stillTimer.current += delta;
      if (isMoving && stillTimer.current > 0.4) setIsMoving(false);
    }

    const tangent = roadCurve.getTangentAt(u);
    if (truck) {
      truck.position.copy(point);
      _ahead.copy(point).add(tangent);
      _headingDummy.position.copy(_ahead);
      _headingDummy.lookAt(point);
      truck.quaternion.slerp(_headingDummy.quaternion, 1 - Math.exp(-6 * delta));
    }

    // Framed continuously from the viewport's own aspect ratio, not a
    // narrow/wide boolean split — a phone held at 0.7 and a phone held at
    // 0.46 both get a framing scaled to their actual shape, instead of
    // snapping between two hand-picked presets at one breakpoint.
    const aspect = state.size.width / state.size.height;
    const wideness = THREE.MathUtils.clamp(THREE.MathUtils.mapLinear(aspect, 0.6, 1.5, 0, 1), 0, 1);
    const { eye, look } = cameraPoseAt(t, point, headingDegAt(tangent), {
      distanceScale: lerp(2.1, 1.6, wideness),
      screenBiasFraction: lerp(0, 0.34, wideness),
      verticalBiasFraction: lerp(0.4, 0, wideness),
      aspect,
    });
    const lambda = 5;
    cameraEye.current.x = THREE.MathUtils.damp(cameraEye.current.x, eye.x, lambda, delta);
    cameraEye.current.y = THREE.MathUtils.damp(cameraEye.current.y, eye.y, lambda, delta);
    cameraEye.current.z = THREE.MathUtils.damp(cameraEye.current.z, eye.z, lambda, delta);
    cameraLook.current.x = THREE.MathUtils.damp(cameraLook.current.x, look.x, lambda, delta);
    cameraLook.current.y = THREE.MathUtils.damp(cameraLook.current.y, look.y, lambda, delta);
    cameraLook.current.z = THREE.MathUtils.damp(cameraLook.current.z, look.z, lambda, delta);
    state.camera.position.copy(cameraEye.current);
    state.camera.lookAt(cameraLook.current);
  });

  return (
    <group ref={truckRef}>
      <DispatchTruck moving={isMoving} />
    </group>
  );
}

function StaticRig({ stage }: { stage: number }) {
  const truckRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const point = roadCurve.getPointAt(stage / MAX_T);
    const tangent = roadCurve.getTangentAt(stage / MAX_T);
    const truck = truckRef.current;
    if (truck) {
      truck.position.copy(point);
      _ahead.copy(point).add(tangent);
      _headingDummy.position.copy(_ahead);
      _headingDummy.lookAt(point);
      truck.quaternion.copy(_headingDummy.quaternion);
    }
    const { eye, look } = cameraPoseAt(stage, point, headingDegAt(tangent));
    state.camera.position.copy(eye);
    state.camera.lookAt(look);
  });

  return (
    <group ref={truckRef}>
      <DispatchTruck moving={false} />
    </group>
  );
}

export function TruckJourneyScene({
  progressRef,
  reducedMotion,
  staticStage,
}: {
  progressRef: RefObject<number>;
  reducedMotion: boolean;
  staticStage: number;
}) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [0, 3, 8], fov: 32 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={["#f4f2ec"]} />
      <fog attach="fog" args={["#f4f2ec", 6, 18]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 3]} intensity={2.2} castShadow />
      <hemisphereLight args={["#ffffff", "#d8d2c4", 0.5]} />

      <Road />
      <WaypointMarkers progressRef={progressRef} reducedMotion={reducedMotion} staticStage={staticStage} />
      {reducedMotion ? <StaticRig stage={staticStage} /> : <Rig progressRef={progressRef} />}

      <ContactShadows position={[0, 0, 0]} opacity={0.45} scale={20} blur={2.2} far={2} />
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#efece3" roughness={0.85} metalness={0.1} />
      </mesh>

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.5} />
      </EffectComposer>
    </Canvas>
  );
}
