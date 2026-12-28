import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * A procedural box truck — not a borrowed glTF asset, so its proportions and
 * the hi-vis stripe match this product's own brand mark (see DispatchMark)
 * instead of a generic stock truck model. Built from primitives, same spirit
 * as the brand mark being hand-drawn rather than a stock lucide icon.
 *
 * The cab is painted in the product teal (not near-black) so it reads as a
 * cab at dusk instead of a dark void, and the lamps sit inside real housings
 * so they stop looking like orbs floating in front of nothing.
 *
 * Forward is local -Z (three.js's default "facing" axis), length runs along
 * Z, width along X — so the parent can orient it with a plain atan2-derived
 * rotation.y instead of a custom offset.
 */

const CAB_TEAL = "#1e6f7e";
const PANEL_DARK = "#141b21";
const CREAM = "#eae6db";
const HIVIS = "#e8850c";
const LIVERY_INK = "#16222b";

/**
 * Paints the Dispatch livery — the container brand mark (see DispatchMark) plus
 * the wordmark — onto a transparent canvas, so it can ride on the cargo-box
 * flanks like printed signage. Same glyph the header uses: a rounded container
 * body, three corrugation ribs, a hi-vis base line, then "Dispatch" set in the
 * site heading face.
 */
function drawLivery(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);

  // ── brand mark, drawn in the SVG's own 24-unit space, scaled up ──
  const markSize = 184;
  const mx = 26;
  const my = (h - markSize) / 2;
  const s = markSize / 24;
  ctx.save();
  ctx.translate(mx, my);
  ctx.scale(s, s);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // container body (rounded rect, 2.75,4.75 → 18.5×14.5, r 1.75)
  const rx = 2.75, ry = 4.75, rw = 18.5, rh = 14.5, r = 1.75;
  ctx.beginPath();
  ctx.moveTo(rx + r, ry);
  ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
  ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
  ctx.arcTo(rx, ry + rh, rx, ry, r);
  ctx.arcTo(rx, ry, rx + rw, ry, r);
  ctx.closePath();
  ctx.strokeStyle = LIVERY_INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // corrugation ribs
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  for (const x of [8, 12, 16]) {
    ctx.moveTo(x, 8.5);
    ctx.lineTo(x, 15.5);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  // hi-vis base
  ctx.strokeStyle = HIVIS;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4.5, 17.25);
  ctx.lineTo(19.5, 17.25);
  ctx.stroke();
  ctx.restore();

  // ── wordmark, fitted to the remaining width ──
  const textX = mx + markSize + 30;
  const avail = w - textX - 24;
  ctx.fillStyle = LIVERY_INK;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "-3px";
  let fs = 160;
  do {
    ctx.font = `600 ${fs}px "Archivo Variable", "IBM Plex Sans Variable", sans-serif`;
  } while (ctx.measureText("Dispatch").width > avail && (fs -= 4) > 24);
  ctx.fillText("Dispatch", textX, h / 2 + 3);
}

/**
 * Two decal planes carrying the livery, one on each cargo-box flank. The far
 * flank samples a horizontally-flipped copy of the same canvas so the wordmark
 * reads the right way round from both sides rather than mirrored on one.
 */
function TruckLivery() {
  const { canvas, ctx, tex, texFlip } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const make = () => {
      const t = new THREE.CanvasTexture(canvas);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    };
    const tex = make();
    const texFlip = make();
    texFlip.repeat.x = -1;
    texFlip.offset.x = 1;
    return { canvas, ctx, tex, texFlip };
  }, []);

  useEffect(() => {
    const draw = () => {
      drawLivery(ctx, canvas.width, canvas.height);
      tex.needsUpdate = true;
      texFlip.needsUpdate = true;
    };
    draw();
    let cancelled = false;
    // Redraw once the heading face is ready, so the wordmark isn't drawn in a fallback.
    document.fonts?.ready.then(() => {
      if (!cancelled) draw();
    });
    return () => {
      cancelled = true;
      tex.dispose();
      texFlip.dispose();
    };
  }, [canvas, ctx, tex, texFlip]);

  const W = 1.12;
  const H = (W * 256) / 640;
  return (
    <group>
      {/* right flank (+X) */}
      <mesh position={[0.506, 0.3, 0.28]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial
          map={texFlip}
          transparent
          depthWrite={false}
          roughness={0.55}
          metalness={0}
          side={THREE.DoubleSide}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>
      {/* left flank (-X) */}
      <mesh position={[-0.506, 0.3, 0.28]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial
          map={tex}
          transparent
          depthWrite={false}
          roughness={0.55}
          metalness={0}
          side={THREE.DoubleSide}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>
    </group>
  );
}

export function DispatchTruck({ moving = false }: { moving?: boolean }) {
  const wheelRefs = useRef<THREE.Group[]>([]);

  useFrame((_, delta) => {
    if (!moving) return;
    for (const wheel of wheelRefs.current) {
      if (wheel) wheel.rotation.x -= delta * 6;
    }
  });

  // x, z of each wheel; y is fixed at the axle height below.
  const wheelPositions = useMemo(
    () =>
      [
        [0.5, -0.55],
        [-0.5, -0.55],
        [0.5, 0.6],
        [-0.5, 0.6],
      ] as const,
    [],
  );

  return (
    <group position={[0, 0.5, 0]}>
      {/* Chassis rail the body and wheels hang off — grounds the truck visually */}
      <mesh position={[0, -0.26, 0.05]} castShadow>
        <boxGeometry args={[0.74, 0.14, 2.5]} />
        <meshStandardMaterial color={PANEL_DARK} roughness={0.7} metalness={0.5} />
      </mesh>

      {/* Cargo box (behind the cab, toward +Z) — clearcoat for a painted-sheet-metal look */}
      <RoundedBox args={[0.98, 1.0, 1.55]} radius={0.04} smoothness={3} position={[0, 0.18, 0.28]} castShadow receiveShadow>
        <meshPhysicalMaterial color={CREAM} roughness={0.46} metalness={0.15} clearcoat={0.4} clearcoatRoughness={0.26} envMapIntensity={1.15} />
      </RoundedBox>
      {/* Hi-vis stripe down each flank — emissive and untone-mapped so Bloom reads it as lit */}
      {[0.5, -0.5].map((x) => (
        <mesh key={x} position={[x, -0.06, 0.28]} castShadow>
          <boxGeometry args={[0.01, 0.14, 1.55]} />
          <meshStandardMaterial color={HIVIS} emissive={HIVIS} emissiveIntensity={1.3} roughness={0.5} toneMapped={false} />
        </mesh>
      ))}
      {/* Dispatch livery — brand mark + wordmark on each cargo-box flank */}
      <TruckLivery />
      {/* Rear doors (toward +Z): a centre seam and two handles so the back reads as doors, not a blank wall */}
      <mesh position={[0, 0.18, 1.06]}>
        <boxGeometry args={[0.03, 0.9, 0.02]} />
        <meshStandardMaterial color="#cfc9bb" roughness={0.6} metalness={0.1} />
      </mesh>
      {[0.2, -0.2].map((x) => (
        <mesh key={x} position={[x, 0.1, 1.07]} castShadow>
          <boxGeometry args={[0.035, 0.22, 0.04]} />
          <meshStandardMaterial color={PANEL_DARK} roughness={0.5} metalness={0.5} />
        </mesh>
      ))}

      {/* Cab (front, toward -Z) — glossy painted teal metal */}
      <RoundedBox args={[0.92, 0.74, 0.62]} radius={0.05} smoothness={3} position={[0, 0.02, -0.82]} castShadow receiveShadow>
        <meshPhysicalMaterial color={CAB_TEAL} roughness={0.3} metalness={0.3} clearcoat={0.85} clearcoatRoughness={0.1} envMapIntensity={1.35} />
      </RoundedBox>
      {/* Lower hood block, slightly narrower, carries the grille + lamps */}
      <RoundedBox args={[0.86, 0.34, 0.26] as [number, number, number]} radius={0.04} smoothness={3} position={[0, -0.3, -1.0]} castShadow>
        <meshPhysicalMaterial color={CAB_TEAL} roughness={0.34} metalness={0.3} clearcoat={0.6} clearcoatRoughness={0.16} />
      </RoundedBox>
      {/* Windshield — glass via transmission */}
      <mesh position={[0, 0.2, -1.07]} rotation={[Math.PI * 0.09, 0, 0]} castShadow>
        <boxGeometry args={[0.82, 0.4, 0.07]} />
        <meshPhysicalMaterial color="#9fc6d6" roughness={0.04} metalness={0.1} transmission={0.55} thickness={0.2} ior={1.4} envMapIntensity={1.7} />
      </mesh>
      {/* Side mirrors on arms */}
      {[0.52, -0.52].map((x) => (
        <group key={x} position={[x, 0.16, -0.95]}>
          <mesh castShadow>
            <boxGeometry args={[0.1, 0.03, 0.03]} />
            <meshStandardMaterial color={PANEL_DARK} roughness={0.6} metalness={0.4} />
          </mesh>
          <mesh position={[Math.sign(x) * 0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.03, 0.16, 0.08]} />
            <meshStandardMaterial color={PANEL_DARK} roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Front bumper + grille */}
      <mesh position={[0, -0.46, -1.12]} castShadow>
        <boxGeometry args={[0.92, 0.13, 0.12]} />
        <meshStandardMaterial color={PANEL_DARK} roughness={0.55} metalness={0.55} />
      </mesh>
      <mesh position={[0, -0.24, -1.12]}>
        <boxGeometry args={[0.58, 0.16, 0.04]} />
        <meshStandardMaterial color="#0d1317" roughness={0.45} metalness={0.6} />
      </mesh>

      {/* Headlights — housing + a bright untone-mapped lamp seated inside it (no floating orbs) */}
      {[0.32, -0.32].map((x) => (
        <group key={x} position={[x, -0.26, -1.12]}>
          <mesh castShadow>
            <boxGeometry args={[0.17, 0.12, 0.06]} />
            <meshStandardMaterial color="#0d1317" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[0.12, 0.08, 0.02]} />
            <meshStandardMaterial color="#fff6dd" emissive="#fff6dd" emissiveIntensity={2.6} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Roof marker lights — a row of small amber beads, the detail that says "goods vehicle" */}
      {[0.22, 0, -0.22].map((x) => (
        <mesh key={x} position={[x, 0.42, -1.04]}>
          <boxGeometry args={[0.05, 0.03, 0.04]} />
          <meshStandardMaterial color={HIVIS} emissive={HIVIS} emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      ))}

      {/* Wheels — tire + metallic hub, spun as a group so the rim turns with the tire */}
      {wheelPositions.map(([x, z], i) => (
        <group
          key={i}
          position={[x, -0.3, z]}
          ref={(el) => {
            if (el) wheelRefs.current[i] = el;
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 0.19, 24]} />
            <meshStandardMaterial color="#15181b" roughness={0.9} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[Math.sign(x) * 0.02, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.2, 20]} />
            <meshStandardMaterial color="#8d949b" roughness={0.28} metalness={0.85} envMapIntensity={1.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
