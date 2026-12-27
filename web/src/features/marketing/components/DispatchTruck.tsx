import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * A procedural low-poly box truck — not a borrowed glTF asset, so its
 * proportions and the hi-vis stripe match this product's own brand mark
 * (see DispatchMark) instead of a generic stock truck model. Built from
 * primitives, same spirit as the brand mark being hand-drawn rather than a
 * stock lucide icon.
 *
 * Forward is local -Z (three.js's default "facing" axis), length runs
 * along Z, width along X — so the parent can orient it with a plain
 * `atan2`-derived rotation.y instead of a custom offset.
 */
export function DispatchTruck({ moving = false }: { moving?: boolean }) {
  const wheelRefs = useRef<THREE.Mesh[]>([]);

  useFrame((_, delta) => {
    if (!moving) return;
    for (const wheel of wheelRefs.current) {
      if (wheel) wheel.rotation.x -= delta * 6;
    }
  });

  const wheelPositions = useMemo(
    () =>
      [
        [0.5, -0.28, -0.55],
        [-0.5, -0.28, -0.55],
        [0.5, -0.28, 0.6],
        [-0.5, -0.28, 0.6],
      ] as const,
    [],
  );

  return (
    <group position={[0, 0.5, 0]}>
      {/* Cargo box (behind the cab, toward +Z) — clearcoat for a painted-sheet-metal look */}
      <mesh position={[0, 0.15, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 0.95, 1.5]} />
        <meshPhysicalMaterial color="#e9e5da" roughness={0.5} metalness={0.15} clearcoat={0.3} clearcoatRoughness={0.3} />
      </mesh>
      {/* Hi-vis stripe along the cargo box — emissive and untone-mapped so Bloom picks it up */}
      <mesh position={[0.476, -0.08, 0.2]} castShadow>
        <boxGeometry args={[0.01, 0.14, 1.5]} />
        <meshStandardMaterial color="#e8850c" emissive="#e8850c" emissiveIntensity={1.4} roughness={0.5} toneMapped={false} />
      </mesh>
      <mesh position={[-0.476, -0.08, 0.2]} castShadow>
        <boxGeometry args={[0.01, 0.14, 1.5]} />
        <meshStandardMaterial color="#e8850c" emissive="#e8850c" emissiveIntensity={1.4} roughness={0.5} toneMapped={false} />
      </mesh>

      {/* Cab (front, toward -Z) — glossy painted metal */}
      <mesh position={[0, -0.05, -0.78]} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.65, 0.55]} />
        <meshPhysicalMaterial color="#1c232b" roughness={0.35} metalness={0.25} clearcoat={0.6} clearcoatRoughness={0.15} />
      </mesh>
      {/* Windshield — glass via transmission */}
      <mesh position={[0, 0.08, -1.02]} rotation={[Math.PI * 0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.8, 0.38, 0.08]} />
        <meshPhysicalMaterial color="#4a6472" roughness={0.05} metalness={0.1} transmission={0.5} thickness={0.2} ior={1.4} />
      </mesh>
      {/* Headlights — bright and untone-mapped so Bloom reads them as lit */}
      <mesh position={[0.3, -0.18, -1.08]}>
        <sphereGeometry args={[0.05, 12, 8]} />
        <meshStandardMaterial color="#fff6dd" emissive="#fff6dd" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
      <mesh position={[-0.3, -0.18, -1.08]}>
        <sphereGeometry args={[0.05, 12, 8]} />
        <meshStandardMaterial color="#fff6dd" emissive="#fff6dd" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>

      {/* Wheels */}
      {wheelPositions.map((pos, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) wheelRefs.current[i] = el;
          }}
          position={pos as unknown as [number, number, number]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.24, 0.24, 0.18, 20]} />
          <meshStandardMaterial color="#17191c" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
