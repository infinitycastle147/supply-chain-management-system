import { type RefObject, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Instance, Instances, Lightformer } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
  N8AO,
  DepthOfField,
  BrightnessContrast,
  HueSaturation,
} from "@react-three/postprocessing";
import * as THREE from "three";
import { DispatchTruck } from "@/features/marketing/components/DispatchTruck";
import { LAST_STATION, STATIONS, STATION_COUNT } from "@/features/marketing/journey-stations";

/**
 * The single, site-wide truck journey. One canvas, fixed behind the whole page
 * (see Landing.tsx); one continuous route with a station per section. The
 * `stationRef` (from use-journey-station.ts) is a float 0 → LAST_STATION driven
 * by document scroll: the truck rides the route at `station / LAST_STATION`, and
 * the camera blends between per-section keyframes by the same float — so the
 * truck arrives, re-framed, exactly as each section centres.
 *
 * Everything is procedural primitives (no glTF, no HDR, no network), same
 * spirit as DispatchTruck and the brand mark being hand-built. The world is laid
 * out RELATIVE TO THE ROUTE — every stack is pushed out along the route's own
 * normal, past a clear corridor — so the truck can never drive through a
 * container the way the old fixed yard let it.
 */

// One waypoint per station, in document order (x, z). A gentle S down -Z; the
// camera is always positioned relative to the truck's heading, so the absolute
// shape only has to feel like a drive, not point at the lens.
const ROUTE_POINTS: [number, number][] = [
  [0.0, 2], // hero
  [2.6, -10], // offer
  [-1.8, -22], // problem
  [1.2, -34], // milestones
  [-2.4, -47], // revenue
  [2.6, -59], // roles
  [-1.2, -71], // returns
  [1.6, -83], // access
  [0.0, -95], // cta — arrival
];

if (ROUTE_POINTS.length !== STATION_COUNT) {
  throw new Error("ROUTE_POINTS and STATIONS are out of sync");
}

const route = new THREE.CatmullRomCurve3(
  ROUTE_POINTS.map(([x, z]) => new THREE.Vector3(x, 0.01, z)),
  false,
  "catmullrom",
  0.5,
);

// Per-station camera: azimuth OFFSET from the truck's heading (not a world
// compass angle — see the note that used to live on the hero scene), elevation,
// distance, and a screen bias that shoves the truck to the side opposite the
// section's content card. Sign of the bias is derived from the station's `side`.
type Keyframe = {
  offsetDeg: number;
  elevationDeg: number;
  distance: number;
  bias: number;
  /** Extra vertical framing: +ve raises the look target, dropping the truck
   * lower in frame (so a centred content card can sit above it). Default 0. */
  lift?: number;
};

const SIDE_BIAS = 0.34;
function biasFor(i: number) {
  const side = STATIONS[i].side;
  return side === "left" ? SIDE_BIAS : side === "right" ? -SIDE_BIAS : 0;
}

const CAMERA_KEYFRAMES: Keyframe[] = [
  { offsetDeg: 62, elevationDeg: 14, distance: 6.2, bias: biasFor(0) }, // hero: side-on, low
  { offsetDeg: 42, elevationDeg: 24, distance: 6.0, bias: biasFor(1) }, // offer: front 3/4, lifted
  { offsetDeg: -40, elevationDeg: 18, distance: 6.0, bias: biasFor(2) }, // problem: opposite 3/4
  { offsetDeg: 30, elevationDeg: 56, distance: 7.2, bias: biasFor(3) }, // milestones: near top-down
  { offsetDeg: -52, elevationDeg: 30, distance: 8.0, bias: biasFor(4) }, // revenue: wide establishing
  { offsetDeg: 55, elevationDeg: 20, distance: 6.4, bias: biasFor(5) }, // roles: 3/4 at the dock
  { offsetDeg: 150, elevationDeg: 20, distance: 6.0, bias: biasFor(6) }, // returns: rear 3/4
  { offsetDeg: -62, elevationDeg: 12, distance: 5.6, bias: biasFor(7) }, // access: low front, the gate
  { offsetDeg: 24, elevationDeg: 22, distance: 7.4, bias: biasFor(8), lift: 0.52 }, // cta: parked at the gate, dropped below the centred card
];

function lerp(a: number, b: number, f: number) {
  return a + (b - a) * f;
}

// Interpolate an angle along the SHORTEST arc. A plain lerp of e.g. 150° → -62°
// sweeps the camera -212° the long way around the truck; the short arc is +148°.
// Normalising the delta to [-180, 180] keeps every transition the near way round.
function lerpAngle(a: number, b: number, f: number) {
  const d = ((b - a + 540) % 360) - 180;
  return a + d * f;
}

function keyframeAt(station: number): Keyframe {
  const i = Math.min(Math.floor(station), CAMERA_KEYFRAMES.length - 2);
  const t = station - i;
  // Smoothstep so each move eases out as a section centres instead of arriving at
  // constant velocity with a kink at every station — a deliberate settle, not drift.
  const f = t * t * (3 - 2 * t);
  const a = CAMERA_KEYFRAMES[i];
  const b = CAMERA_KEYFRAMES[i + 1];
  return {
    offsetDeg: lerpAngle(a.offsetDeg, b.offsetDeg, f),
    elevationDeg: lerp(a.elevationDeg, b.elevationDeg, f),
    distance: lerp(a.distance, b.distance, f),
    bias: lerp(a.bias, b.bias, f),
    lift: lerp(a.lift ?? 0, b.lift ?? 0, f),
  };
}

function headingDegAt(tangent: THREE.Vector3) {
  return THREE.MathUtils.radToDeg(Math.atan2(tangent.x, tangent.z));
}

const UP = new THREE.Vector3(0, 1, 0);
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const VFOV = THREE.MathUtils.degToRad(32);

function cameraPose(
  station: number,
  truckPos: THREE.Vector3,
  headingDeg: number,
  opts: { distanceScale?: number; screenBiasScale?: number; verticalBias?: number; aspect?: number } = {},
) {
  const { distanceScale = 1, screenBiasScale = 1, verticalBias = 0, aspect = 1 } = opts;
  const k = keyframeAt(station);
  const distance = k.distance * distanceScale;
  const az = THREE.MathUtils.degToRad(headingDeg + k.offsetDeg);
  const el = THREE.MathUtils.degToRad(k.elevationDeg);
  const height = distance * Math.sin(el);
  const horizontal = distance * Math.cos(el);
  const look = new THREE.Vector3(truckPos.x, 0.5, truckPos.z);
  const eye = new THREE.Vector3(
    truckPos.x + horizontal * Math.sin(az),
    0.5 + height,
    truckPos.z + horizontal * Math.cos(az),
  );

  const bias = k.bias * screenBiasScale;
  if (bias !== 0) {
    const hFov = 2 * Math.atan(Math.tan(VFOV / 2) * aspect);
    const biasWorldUnits = distance * Math.tan(hFov / 2) * bias;
    _forward.subVectors(look, eye).normalize();
    _right.crossVectors(_forward, UP).normalize();
    look.addScaledVector(_right, -biasWorldUnits);
  }
  const totalVerticalBias = verticalBias + (k.lift ?? 0);
  if (totalVerticalBias !== 0) {
    look.y += distance * Math.tan(VFOV / 2) * totalVerticalBias;
  }
  return { eye, look };
}

// ── Procedural corrugation normal map, shared by every stack ─────────────────
function useCorrugationNormal() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 8;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(c.width, c.height);
    const ribs = 22;
    for (let x = 0; x < c.width; x++) {
      const phase = (x / c.width) * ribs;
      const saw = Math.abs((phase % 1) - 0.5) * 2;
      const nx = (saw - 0.5) * 2 * 0.8;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      const r = Math.round((nx * 0.5 + 0.5) * 255);
      const b = Math.round((nz * 0.5 + 0.5) * 255);
      for (let y = 0; y < c.height; y++) {
        const idx = (y * c.width + x) * 4;
        img.data[idx] = r;
        img.data[idx + 1] = 128;
        img.data[idx + 2] = b;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 1);
    tex.anisotropy = 4;
    return tex;
  }, []);
}

const CONTAINER_COLORS = [
  "#146b8f", "#c07518", "#0a7a3e", "#b14240", "#5b6b78", "#cdbf9f", "#155c69", "#8a6d2f",
] as const;

const CONTAINER_H = 1.3;

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Box = { position: [number, number, number]; scale: [number, number, number]; color: string; rotY: number };

// The camera orbits the truck at up to ~11 units of horizontal reach (widest on
// the pulled-back revenue shot, further on phones). Freight nearer than that
// buries the lens inside a container — the old fixed yard's mistake. So the yard
// is a *skyline* set back past the camera's reach, read as depth through the
// fog, not a tunnel the camera lives in.
const YARD_INNER = 15; // nearest stack centre to the route centreline

/**
 * The yard that flanks the whole route, laid out relative to it: at steps along
 * the curve we push rows of containers out along the curve's own normal, from
 * YARD_INNER outward on both sides — a receding wall of freight the truck drives
 * between, always in open lane, camera never buried.
 */
function useRouteStacks() {
  return useMemo(() => {
    const rand = rng(1337);
    const boxes: Box[] = [];
    const tangent = new THREE.Vector3();
    const point = new THREE.Vector3();

    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      point.copy(route.getPointAt(u));
      tangent.copy(route.getTangentAt(u));
      const headY = Math.atan2(tangent.x, tangent.z);
      // normal in XZ, perpendicular to the tangent
      const nx = tangent.z;
      const nz = -tangent.x;
      const nLen = Math.hypot(nx, nz) || 1;

      for (let side = -1; side <= 1; side += 2) {
        const rows = 2 + Math.floor(rand() * 3.4); // 2..5 rows deep, a real mass
        for (let row = 0; row < rows; row++) {
          if (rand() < 0.14) continue; // gaps, so it isn't a solid unbroken wall
          const offset = side * (YARD_INNER + row * 3.1);
          const cx = point.x + (nx / nLen) * offset;
          const cz = point.z + (nz / nLen) * offset;
          // taller further back so the yard builds a skyline, not a flat fence
          const h = 2 + Math.floor(rand() * (row < 2 ? 3 : 5));
          const w = 2.2 * (0.9 + rand() * 0.2);
          const l = 5.4 * (0.9 + rand() * 0.25);
          const jitterY = (rand() - 0.5) * 0.1;
          for (let level = 0; level < h; level++) {
            const jx = level > 0 ? (rand() - 0.5) * 0.3 : 0;
            boxes.push({
              position: [cx + jx, CONTAINER_H / 2 + level * (CONTAINER_H + 0.03), cz],
              scale: [w, CONTAINER_H, l],
              color: CONTAINER_COLORS[Math.floor(rand() * CONTAINER_COLORS.length)],
              rotY: headY + jitterY,
            });
          }
        }
      }
    }
    return boxes;
  }, []);
}

function JourneyWorld() {
  const normalMap = useCorrugationNormal();
  const boxes = useRouteStacks();
  const roadGeometry = useMemo(() => new THREE.TubeGeometry(route, 180, 1.9, 8, false), []);

  return (
    <group>
      {/* the road ribbon, flattened onto the ground */}
      <mesh geometry={roadGeometry} scale={[1, 0.015, 1]} receiveShadow>
        <meshStandardMaterial color="#363b41" roughness={0.95} />
      </mesh>

      <Instances limit={boxes.length} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.6, 0.6)}
          roughness={0.74}
          metalness={0.38}
          envMapIntensity={0.85}
        />
        {boxes.map((b, i) => (
          <Instance key={i} position={b.position} scale={b.scale} rotation={[0, b.rotY, 0]} color={b.color} />
        ))}
      </Instances>
    </group>
  );
}

// ── The dusk sky gradient, straight onto scene.background ────────────────────
function DuskSky() {
  const { scene } = useThree();
  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = 2;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#102a33");
    g.addColorStop(0.46, "#1d4a54");
    g.addColorStop(0.74, "#6a7a5a");
    g.addColorStop(0.9, "#e8a054");
    g.addColorStop(1, "#ffcf93");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 2, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const prev = scene.background;
    scene.background = tex;
    return () => {
      scene.background = prev;
      tex.dispose();
    };
  }, [scene]);
  return null;
}

const _headingDummy = new THREE.Object3D();
const _ahead = new THREE.Vector3();

function Rig({ stationRef, reducedMotion }: { stationRef: RefObject<number>; reducedMotion: boolean }) {
  const truckRef = useRef<THREE.Group>(null);
  const cameraEye = useRef(new THREE.Vector3());
  const cameraLook = useRef(new THREE.Vector3());
  const prev = useRef(0);
  const movingRef = useRef(false);
  const stillTimer = useRef(0);
  const inited = useRef(false);

  useFrame((state, delta) => {
    // Reduced motion freezes the journey at the opening station: a still dusk
    // backdrop the content scrolls over, no scroll-driven camera moves.
    const station = THREE.MathUtils.clamp(reducedMotion ? 0 : stationRef.current, 0, LAST_STATION);
    const u = LAST_STATION > 0 ? station / LAST_STATION : 0;
    const point = route.getPointAt(u);
    const tangent = route.getTangentAt(u);

    const moving = Math.abs(station - prev.current) > 0.0004;
    prev.current = station;
    if (moving) {
      stillTimer.current = 0;
      movingRef.current = true;
    } else {
      stillTimer.current += delta;
      if (stillTimer.current > 0.4) movingRef.current = false;
    }

    const truck = truckRef.current;
    if (truck) {
      truck.position.copy(point);
      _ahead.copy(point).add(tangent);
      _headingDummy.position.copy(_ahead);
      _headingDummy.lookAt(point);
      truck.quaternion.slerp(_headingDummy.quaternion, 1 - Math.exp(-6 * delta));
    }

    // Aspect-aware framing: narrow viewports pull the camera back, drop the
    // side bias (content stacks above/below the truck instead of beside it) and
    // lift the truck into the upper band (the content cards sit lower on phones).
    const aspect = state.size.width / state.size.height;
    const wideness = THREE.MathUtils.clamp(THREE.MathUtils.mapLinear(aspect, 0.6, 1.5, 0, 1), 0, 1);
    const { eye, look } = cameraPose(station, point, headingDegAt(tangent), {
      distanceScale: lerp(1.6, 1.0, wideness),
      screenBiasScale: wideness,
      verticalBias: lerp(-0.3, 0, wideness),
      aspect,
    });

    if (!inited.current) {
      cameraEye.current.copy(eye);
      cameraLook.current.copy(look);
      inited.current = true;
    }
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
      <DispatchTruck moving={!reducedMotion && movingRef.current} />
    </group>
  );
}

export function JourneyCanvas({
  stationRef,
  reducedMotion,
}: {
  stationRef: RefObject<number>;
  reducedMotion: boolean;
}) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [0, 3, 10], fov: 32 }}
      gl={{ antialias: true, toneMappingExposure: 1.34 }}
      frameloop={reducedMotion ? "demand" : "always"}
    >
      <DuskSky />
      <fog attach="fog" args={["#2a4751", 18, 60]} />

      <directionalLight
        position={[-9, 6, 7]}
        intensity={3.6}
        color="#ffd29a"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={0.5}
        shadow-camera-far={54}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-intensity={0.82}
      />
      <directionalLight position={[8, 6, -5]} intensity={1.3} color="#8fb6cf" />
      <directionalLight position={[1, 2.6, -9]} intensity={1.8} color="#ffb165" />
      <directionalLight position={[0, 5, 9]} intensity={1.35} color="#cfe1ec" />
      <directionalLight position={[7, 4, -6]} intensity={1.1} color="#ffd3a1" />
      <hemisphereLight args={["#5c8395", "#201a10", 1.3]} />
      <ambientLight intensity={0.6} color="#aecad8" />

      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#13303a"]} />
        <Lightformer form="rect" intensity={3.8} color="#ffdcac" position={[-6, 6, 4]} scale={[14, 5, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#9fc2d8" position={[7, 4, -4]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#ffbe7a" position={[0, 1.2, -8]} scale={[16, 2, 1]} />
      </Environment>

      <JourneyWorld />
      <Rig stationRef={stationRef} reducedMotion={reducedMotion} />

      <ContactShadows position={[0, 0, 0]} opacity={0.5} scale={30} blur={2.6} far={3} color="#06100f" />
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        {/* Damp-dock asphalt: low enough roughness to catch a faint reflection of
            the dusk sky and the truck, so the ground reads wet-at-dusk, not flat felt */}
        <meshStandardMaterial color="#2b3338" roughness={0.42} metalness={0.5} envMapIntensity={0.95} />
      </mesh>

      {/* multisampling fixes the aliasing the post-processing pass otherwise introduces
          (the canvas `antialias` is bypassed once effects render to an offscreen buffer).
          Order: AO darkens → DoF blurs depth → Bloom glows → grade → vignette. */}
      <EffectComposer multisampling={4}>
        <N8AO halfRes quality="medium" aoRadius={1.7} distanceFalloff={1.1} intensity={1.35} color="#09191f" />
        <DepthOfField worldFocusDistance={7} worldFocusRange={14} bokehScale={2.2} height={700} />
        <Bloom mipmapBlur luminanceThreshold={1.5} intensity={0.42} />
        <BrightnessContrast brightness={0} contrast={0.08} />
        <HueSaturation saturation={0.06} />
        <Vignette eskil={false} offset={0.3} darkness={0.34} />
      </EffectComposer>
    </Canvas>
  );
}
