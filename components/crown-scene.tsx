"use client";

import { Billboard, CameraControls, Environment, Lightformer, PerspectiveCamera, Sparkles, useGLTF } from "@react-three/drei";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { imperialCrown, type Hotspot } from "@/exhibits/imperial-crown";
import { daisTop, treasuryObjects, type TreasuryObject } from "@/exhibits/treasury-objects";

type Props = {
  selected: Hotspot | null;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  hoveredId: string | null;
  cameraRevision: number;
  exploded: number;
  penlight: boolean;
  xray: boolean;
  featured: TreasuryObject | null;
  onFeature: (id: string) => void;
};

const BANDS = 4;

function cloneModel(source: THREE.Object3D) {
  const clone = source.clone(true);
  clone.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) mesh.material = (mesh.material as THREE.Material).clone();
  });
  return clone;
}

function styleModel(root: THREE.Object3D, xray: boolean, item: TreasuryObject, planes?: THREE.Plane[]) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as THREE.MeshStandardMaterial;
    material.wireframe = xray;
    material.emissive.set(xray ? "#c1ae86" : item.id === "crystal-skull" ? "#123b40" : "#000000");
    material.emissiveIntensity = xray ? 0.45 : 1;
    if (item.id === "crystal-skull" && material instanceof THREE.MeshPhysicalMaterial) {
      material.color.set("#70ced3");
      material.roughness = 0.38;
      material.transmission = 0.3;
      material.thickness = 0.2;
      material.attenuationDistance = 1.5;
    }
    if (planes) {
      material.clippingPlanes = planes;
      material.side = THREE.DoubleSide;
    }
    material.needsUpdate = true;
  });
}

function ObjectModel({ item, height, xray, exploded, maxWidth }: { item: TreasuryObject; height: number; xray: boolean; exploded?: number; maxWidth?: number }) {
  const { scene } = useGLTF(item.model);
  const fit = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(scene);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = Math.min(height / size.y, maxWidth ? maxWidth / Math.max(size.x, size.z) : Infinity);
    return { scale, offset: [-center.x * scale, -bounds.min.y * scale, -center.z * scale] as [number, number, number] };
  }, [scene, height, maxWidth]);
  const whole = useMemo(() => cloneModel(scene), [scene]);
  const hasBands = exploded !== undefined;
  const bands = useMemo(() => !hasBands ? [] : Array.from({ length: BANDS }, () => ({
    object: cloneModel(scene),
    planes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)],
  })), [scene, hasBands]);
  const group = useRef<THREE.Group>(null);
  const worldPosition = useMemo(() => new THREE.Vector3(), []);
  const separation = exploded ?? 0;
  const split = separation > 0.001;

  useLayoutEffect(() => {
    styleModel(whole, xray, item);
    bands.forEach((band) => styleModel(band.object, xray, item, band.planes));
  }, [whole, bands, xray, item]);
  useFrame(() => {
    if (!bands.length) return;
    const baseY = group.current?.getWorldPosition(worldPosition).y ?? 0;
    bands.forEach((band, index) => {
      const shift = separation * height * 0.18 * index;
      band.planes[0].constant = -(baseY + shift + (index * height) / BANDS - (index === 0 ? 1 : 0));
      band.planes[1].constant = baseY + shift + ((index + 1) * height) / BANDS + (index === BANDS - 1 ? 1 : 0);
    });
  });

  return (
    <group ref={group}>
      <group position={fit.offset} scale={fit.scale} visible={!split}><primitive object={whole} /></group>
      {bands.map((band, index) => (
        <group key={index} position={[fit.offset[0], fit.offset[1] + separation * height * 0.18 * index, fit.offset[2]]} scale={fit.scale} visible={split}>
          <primitive object={band.object} />
        </group>
      ))}
    </group>
  );
}

function FeaturedObject({ item, exploded, xray, onSelect, onReady }: Pick<Props, "exploded" | "xray" | "onSelect"> & { item: TreasuryObject; onReady: () => void }) {
  useEffect(() => { onReady(); }, [onReady]);
  const nearest = (point: THREE.Vector3) => item.hotspots.reduce((best, spot) =>
    point.distanceTo(new THREE.Vector3(...spot.position)) < point.distanceTo(new THREE.Vector3(...best.position)) ? spot : best);
  return (
    <group position={[0, daisTop, 0]}>
      <group
        onClick={(event) => { event.stopPropagation(); onSelect(nearest(event.point).id); }}
        onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { document.body.style.cursor = ""; }}
      >
        <ObjectModel item={item} height={item.height} xray={xray} exploded={exploded} />
      </group>
    </group>
  );
}

function hotspotOffset(spot: Hotspot, featured: TreasuryObject | null, exploded: number): [number, number, number] {
  const band = featured ? THREE.MathUtils.clamp(Math.floor((spot.position[1] - daisTop) / featured.height * BANDS), 0, BANDS - 1) : 0;
  const y = featured ? exploded * featured.height * 0.18 * band : spot.id === "edward" ? exploded * 0.55 : spot.id === "arches" ? exploded * 0.38 : spot.id === "velvet" ? exploded * 0.32 : 0;
  const z = !featured && spot.id === "cullinan" ? exploded * 0.3 : !featured && spot.id === "stuart" ? -exploded * 0.3 : 0;
  return [0, y, z];
}

function HotspotMarkers({ hotspots, featured, selected, hoveredId, exploded, onSelect, onHover }: Pick<Props, "featured" | "selected" | "hoveredId" | "exploded" | "onSelect" | "onHover"> & { hotspots: Hotspot[] }) {
  if (selected) return null;
  return hotspots.map((spot) => {
    const [, shift, zShift] = hotspotOffset(spot, featured, exploded);
    const active = hoveredId === spot.id;
    return (
      <Billboard key={spot.id} position={[spot.position[0], spot.position[1] + shift, spot.position[2] + zShift]}>
        <mesh
          onClick={(event) => { event.stopPropagation(); onSelect(spot.id); }}
          onPointerOver={(event) => { event.stopPropagation(); onHover(spot.id); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}
        >
          <circleGeometry args={[0.085, 24]} />
          <meshBasicMaterial transparent opacity={0} depthTest={false} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, 0.002]} raycast={() => null}>
          <ringGeometry args={[0.055, 0.063, 32]} />
          <meshBasicMaterial color="#e6d3ac" transparent opacity={active ? 1 : 0.8} depthTest={false} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, 0.003]} raycast={() => null}>
          <circleGeometry args={[active ? 0.026 : 0.016, 16]} />
          <meshBasicMaterial color="#fff3d4" depthTest={false} depthWrite={false} />
        </mesh>
      </Billboard>
    );
  });
}

const gold = "#b18a46";
const paleGold = "#e3c682";

const gemGeometry = (() => {
  const vertices: number[] = [];
  const indices: number[] = [];
  for (const [radius, depth] of [[0.52, 0.55], [1, 0.05], [0.92, -0.12]]) {
    for (let i = 0; i < 8; i++) {
      const angle = Math.PI * 2 * i / 8;
      vertices.push(Math.cos(angle) * radius, Math.sin(angle) * radius, depth);
    }
  }
  vertices.push(0, 0, -0.9, 0, 0, 0.55);
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8;
    indices.push(25, i, next, i, 8 + i, 8 + next, i, 8 + next, next);
    indices.push(8 + i, 16 + i, 16 + next, 8 + i, 16 + next, 8 + next);
    indices.push(16 + i, 24, 16 + next);
  }
  const indexed = new THREE.BufferGeometry();
  indexed.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  indexed.setIndex(indices);
  const geometry = indexed.toNonIndexed();
  indexed.dispose();
  geometry.computeVertexNormals();
  return geometry;
})();

function Pave({ positions, xray }: { positions: [number, number, number][]; xray: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const matrix = new THREE.Matrix4();
    positions.forEach(([x, y, z], index) => {
      mesh.current?.setMatrixAt(index, matrix.makeTranslation(x, y, z));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [positions]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, positions.length]}>
      <octahedronGeometry args={[0.027, 1]} />
      <meshStandardMaterial color="#f0f3f1" metalness={0.75} roughness={0.12} wireframe={xray} />
    </instancedMesh>
  );
}

function PearlRim({ y, radius }: { y: number; radius: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < 96; i++) {
      const angle = i * Math.PI * 2 / 96;
      mesh.current.setMatrixAt(i, matrix.makeTranslation(Math.sin(angle) * radius, y, Math.cos(angle) * radius));
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [radius, y]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 96]}>
      <sphereGeometry args={[0.035, 10, 8]} />
      <meshPhysicalMaterial color="#eae4d7" metalness={0.05} roughness={0.24} clearcoat={0.8} />
    </instancedMesh>
  );
}

function Jewel({ position, rotation = [0, 0, 0], color = "#eaf7ff", scale = 0.1, id, onSelect, onHover, xray = false }: {
  position: [number, number, number]; rotation?: [number, number, number]; color?: string; scale?: number | [number, number, number]; id?: string;
  onSelect: Props["onSelect"]; onHover: Props["onHover"]; xray?: boolean;
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={id ? (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); onSelect(id); } : undefined}
      onPointerOver={id ? (event) => { event.stopPropagation(); onHover(id); document.body.style.cursor = "pointer"; } : undefined}
      onPointerOut={id ? () => { onHover(null); document.body.style.cursor = ""; } : undefined}
    >
      <primitive object={gemGeometry} attach="geometry" />
      <meshPhysicalMaterial color={color} metalness={0.5} roughness={0.08} clearcoat={1} clearcoatRoughness={0.03} envMapIntensity={1.6} emissive={color} emissiveIntensity={0.05} wireframe={xray} />
    </mesh>
  );
}

function Arch({ rotation, exploded, xray }: { rotation: number; exploded: number; xray: boolean }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.04, 1.26, 0),
    new THREE.Vector3(-0.88, 1.74, 0),
    new THREE.Vector3(-0.52, 2.16, 0),
    new THREE.Vector3(0, 2.37, 0),
    new THREE.Vector3(0.52, 2.16, 0),
    new THREE.Vector3(0.88, 1.74, 0),
    new THREE.Vector3(1.04, 1.26, 0),
  ]), []);
  const stones = useMemo(() => Array.from({ length: 144 }, (_, i): [number, number, number] => {
    const point = curve.getPoint((Math.floor(i / 4) + 0.5) / 36);
    return [point.x, point.y + (i % 2 ? 0.025 : -0.025), i % 4 < 2 ? 0.065 : -0.065];
  }), [curve]);
  return (
    <group rotation={[0, rotation, 0]} position={[0, exploded * 0.38, 0]}>
      <mesh>
        <tubeGeometry args={[curve, 64, 0.065, 8, false]} />
        <meshStandardMaterial color={gold} metalness={0.85} roughness={0.22} wireframe={xray} />
      </mesh>
      <Pave positions={stones} xray={xray} />
    </group>
  );
}

function Crown({ onSelect, onHover, exploded, xray }: Pick<Props, "onSelect" | "onHover" | "exploded" | "xray">) {
  const ornamentAngles = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  const bandStones = useMemo(() => Array.from({ length: 288 }, (_, i): [number, number, number] => {
    const row = Math.floor(i / 96);
    const angle = (i % 96 + (row % 2) * 0.5) * Math.PI * 2 / 96;
    return [Math.sin(angle) * 1.16, 0.68 + row * 0.14, Math.cos(angle) * 1.16];
  }), []);
  return (
    <group position={[0, -0.15, 0]}>
      {/* Velvet and the ermine border */}
      <mesh position={[0, 1.08 + exploded * 0.32, 0]} scale={[0.98, 1.05, 0.98]} onClick={(e) => { e.stopPropagation(); onSelect("velvet"); }}>
        <sphereGeometry args={[1, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#3c173c" roughness={0.96} wireframe={xray} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[1.09, 1.08, 0.25, 64, 1, true]} />
        <meshStandardMaterial color="#d4c7a6" roughness={0.95} side={THREE.DoubleSide} wireframe={xray} />
      </mesh>
      {Array.from({ length: 32 }, (_, i) => {
        const a = i * Math.PI * 2 / 32;
        return <mesh key={`ermine-${i}`} position={[Math.sin(a) * 1.095, 0.48 + (i % 2) * 0.06, Math.cos(a) * 1.095]} scale={[0.027, 0.055, 0.027]}><sphereGeometry args={[1, 6, 6]} /><meshStandardMaterial color="#28231e" /></mesh>;
      })}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[1.15, 1.13, 0.48, 64, 1, true]} />
        <meshStandardMaterial color={gold} metalness={0.82} roughness={0.27} side={THREE.DoubleSide} wireframe={xray} />
      </mesh>
      {[0.57, 0.64, 1.01, 1.08].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.145, y === 0.57 || y === 1.08 ? 0.035 : 0.018, 8, 96]} />
          <meshStandardMaterial color={paleGold} metalness={0.85} roughness={0.2} wireframe={xray} />
        </mesh>
      ))}
      <PearlRim y={0.59} radius={1.15} />
      <PearlRim y={1.07} radius={1.15} />
      <Pave positions={bandStones} xray={xray} />
      {Array.from({ length: 48 }, (_, i) => {
        const a = i * Math.PI * 2 / 48;
        return <Jewel key={`band-${i}`} position={[Math.sin(a) * 1.16, 0.82, Math.cos(a) * 1.16]} rotation={[0, a, 0]} scale={i % 4 === 0 ? 0.075 : 0.045} color={i % 8 === 2 ? "#527bb0" : "#f1e9d5"} onSelect={onSelect} onHover={onHover} xray={xray} />;
      })}
      {ornamentAngles.map((a, i) => (
        <group key={i} position={[Math.sin(a) * 1.08, 1.1, Math.cos(a) * 1.08]} rotation={[0, a, 0]} onClick={(e) => { e.stopPropagation(); onSelect(i === 0 ? "ruby" : "arches"); }}>
          <mesh position={[0, 0.27, 0]}><boxGeometry args={[0.12, 0.52, 0.085]} /><meshStandardMaterial color={gold} metalness={0.85} roughness={0.25} wireframe={xray} /></mesh>
          <mesh position={[0, 0.27, 0]}><boxGeometry args={[0.36, 0.11, 0.085]} /><meshStandardMaterial color={gold} metalness={0.85} roughness={0.25} wireframe={xray} /></mesh>
          {[[-0.18, 0.27], [0.18, 0.27], [0, 0.54]].map(([x, y], j) => <mesh key={j} position={[x, y, 0]} scale={0.07}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={paleGold} metalness={0.8} roughness={0.2} /></mesh>)}
          <mesh position={[0, 0.27, 0.06]}><torusGeometry args={[i === 0 ? 0.14 : 0.1, 0.018, 8, 24]} /><meshStandardMaterial color={paleGold} metalness={0.9} roughness={0.18} /></mesh>
          {[-1, 1].map((side) => <mesh key={side} position={[side * 0.12, 0.41, 0]} rotation={[0, 0, side * -0.5]} scale={[0.055, 0.17, 0.04]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color={gold} metalness={0.85} roughness={0.22} wireframe={xray} /></mesh>)}
          <Pave positions={Array.from({ length: 20 }, (_, j): [number, number, number] => {
            const angle = j * Math.PI * 2 / 20;
            return [Math.sin(angle) * 0.15, 0.27 + Math.cos(angle) * 0.15, 0.075];
          })} xray={xray} />
          <Jewel position={[0, 0.27, 0.08]} color={i === 0 ? "#a91628" : "#dce9ec"} scale={i === 0 ? 0.13 : 0.075} id={i === 0 ? "ruby" : "arches"} onSelect={onSelect} onHover={onHover} xray={xray} />
        </group>
      ))}
      <Arch rotation={0} exploded={exploded} xray={xray} />
      <Arch rotation={Math.PI / 2} exploded={exploded} xray={xray} />
      <group position={[0, exploded * 0.55, 0]}>
        <mesh position={[0, 2.4, 0]}><sphereGeometry args={[0.19, 24, 16]} /><meshStandardMaterial color={gold} metalness={0.85} roughness={0.2} wireframe={xray} /></mesh>
        <mesh position={[0, 2.71, 0]}><boxGeometry args={[0.11, 0.47, 0.1]} /><meshStandardMaterial color={paleGold} metalness={0.8} roughness={0.2} wireframe={xray} /></mesh>
        <mesh position={[0, 2.73, 0]}><boxGeometry args={[0.36, 0.1, 0.1]} /><meshStandardMaterial color={paleGold} metalness={0.8} roughness={0.2} wireframe={xray} /></mesh>
        <Jewel position={[0, 2.73, 0.08]} scale={0.095} color="#477fc4" id="edward" onSelect={onSelect} onHover={onHover} xray={xray} />
      </group>
      {[0, 1, 2, 3].map((i) => {
        const a = i * Math.PI / 2 + Math.PI / 4;
        return (
          <group key={i} position={[Math.sin(a) * 0.38, 1.98, Math.cos(a) * 0.38]} onClick={(event) => { event.stopPropagation(); onSelect("pearls"); }} onPointerOver={(event) => { event.stopPropagation(); onHover("pearls"); document.body.style.cursor = "pointer"; }} onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}>
            <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.012, 0.012, 0.15, 8]} /><meshStandardMaterial color={gold} metalness={0.8} roughness={0.2} /></mesh>
            <mesh position={[0, -0.17, 0]} scale={[0.085, 0.12, 0.085]}><sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color="#eee8d7" roughness={0.2} metalness={0.08} clearcoat={0.9} wireframe={xray} /></mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.84, 1.18]}><torusGeometry args={[0.19, 0.025, 8, 32]} /><meshStandardMaterial color={paleGold} metalness={0.9} roughness={0.18} /></mesh>
      <Jewel position={[0, 0.84, 1.2 + exploded * 0.3]} scale={[0.17, 0.15, 0.12]} id="cullinan" onSelect={onSelect} onHover={onHover} xray={xray} />
      <Jewel position={[0, 0.84, -1.2 - exploded * 0.3]} rotation={[0, Math.PI, 0]} scale={[0.16, 0.13, 0.1]} color="#3870ae" id="stuart" onSelect={onSelect} onHover={onHover} xray={xray} />
    </group>
  );
}

function CameraRig({ selected, featured, exploded, cameraRevision }: Pick<Props, "selected" | "featured" | "exploded" | "cameraRevision">) {
  const controls = useRef<CameraControls>(null);
  const previous = useRef<{ selected: Hotspot | null; featured: TreasuryObject | null; cameraRevision: number; y: number; z: number } | null>(null);
  const width = useThree((state) => state.size.width);
  const [, offsetY, offsetZ] = selected ? hotspotOffset(selected, featured, exploded) : [0, 0, 0];
  useEffect(() => {
    if (!controls.current) return;
    const last = previous.current;
    if (!last || last.selected !== selected || last.featured !== featured || last.cameraRevision !== cameraRevision) {
      const sourcePosition = selected?.camera ?? featured?.camera ?? [4.1, 2.7, 5.7];
      const sourceTarget = selected?.position ?? featured?.target ?? [0, 1.35, 0];
      const overviewLift = !selected && featured ? featured.height * 0.12 : 0;
      const position: [number, number, number] = [sourcePosition[0], sourcePosition[1] + offsetY + overviewLift, sourcePosition[2] + offsetZ];
      const target: [number, number, number] = [sourceTarget[0], sourceTarget[1] + offsetY + overviewLift, sourceTarget[2] + offsetZ];
      void controls.current.setLookAt(...position, ...target, !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } else if (selected) {
      const target = controls.current.getTarget(new THREE.Vector3());
      void controls.current.moveTo(target.x, target.y + offsetY - last.y, target.z + offsetZ - last.z, true);
    }
    previous.current = { selected, featured, cameraRevision, y: offsetY, z: offsetZ };
  }, [selected, featured, offsetY, offsetZ, cameraRevision]);
  return <>
    <PerspectiveCamera makeDefault position={[4.1, 2.7, 5.7]} fov={width < 700 ? 60 : 48} />
    <CameraControls ref={controls} makeDefault minDistance={1.2} maxDistance={8} minPolarAngle={0.3} maxPolarAngle={Math.PI / 2 + 0.1} />
  </>;
}

function ExhibitArrival({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const reducedMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useFrame((_, delta) => {
    if (group.current) group.current.position.y = reducedMotion ? 0 : THREE.MathUtils.damp(group.current.position.y, 0, 5, delta);
  });
  return <group ref={group} position={[0, reducedMotion ? 0 : -0.12, 0]}>{children}</group>;
}

function DaisMarkings() {
  const marks = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!marks.current) return;
    const mark = new THREE.Object3D();
    for (let i = 0; i < 48; i++) {
      const angle = i * Math.PI * 2 / 48;
      mark.position.set(Math.sin(angle) * 1.56, 0.153, Math.cos(angle) * 1.56);
      mark.rotation.set(0, angle, 0);
      mark.scale.set(1, 1, i % 4 === 0 ? 1 : 0.55);
      mark.updateMatrix();
      marks.current.setMatrixAt(i, mark.matrix);
    }
    marks.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={marks} args={[undefined, undefined, 48]} raycast={() => null}>
      <boxGeometry args={[0.012, 0.005, 0.1]} />
      <meshStandardMaterial color="#a28d67" metalness={0.75} roughness={0.4} />
    </instancedMesh>
  );
}

function CasePlaque({ item, index, onSelect }: { item: TreasuryObject; index: number; onSelect: Props["onFeature"] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 192;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to create exhibit label");
    context.fillStyle = "#202a22";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#a5936b";
    context.strokeRect(5, 5, 502, 182);
    context.fillStyle = "#b9a67d";
    context.font = "22px monospace";
    context.fillText(String(index + 2).padStart(2, "0"), 27, 58);
    context.font = "18px monospace";
    context.fillText("THE SOVEREIGN VAULT", 85, 58);
    context.fillStyle = "#e7e0cc";
    context.font = "36px Georgia, serif";
    context.fillText(item.name, 27, 125, 458);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [index, item.name]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <group rotation={[0, Math.atan2(-item.casePosition[0], -item.casePosition[2]), 0]}>
      <mesh position={[0, 0.72, 0.64]}
        onClick={(event) => { event.stopPropagation(); onSelect(item.id); }}
        onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { document.body.style.cursor = ""; }}
      >
        <planeGeometry args={[0.68, 0.255]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
}

function DisplayObject({ item, index, featured, xray, onSelect, loadModel }: { item: TreasuryObject; index: number; featured: boolean; xray: boolean; onSelect: Props["onFeature"]; loadModel: boolean }) {
  return (
    <group position={[item.casePosition[0], -0.57, item.casePosition[2]]}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.57, 0.66, 1, 8]} /><meshStandardMaterial color="#38443b" roughness={0.8} /></mesh>
      <mesh position={[0, 1.02, 0]}><cylinderGeometry args={[0.62, 0.62, 0.06, 8]} /><meshStandardMaterial color="#8b8064" metalness={0.65} roughness={0.4} /></mesh>
      {!featured && loadModel && <Suspense fallback={null}>
        <group position={[0, 1.05, 0]} onClick={(event) => { event.stopPropagation(); onSelect(item.id); }} onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = "pointer"; }} onPointerOut={() => { document.body.style.cursor = ""; }}>
          <ObjectModel item={item} height={1.15} maxWidth={1.04} xray={xray} />
          <mesh position={[0, 0.58, 0]}><boxGeometry args={[1.1, 1.25, 1.1]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
        </group>
      </Suspense>}
      <mesh position={[0, 1.72, 0]}
        onClick={(event) => { event.stopPropagation(); onSelect(item.id); }}
        onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { document.body.style.cursor = ""; }}
      ><boxGeometry args={[1.3, 1.4, 1.3]} /><meshPhysicalMaterial color="#c8d3c4" transparent opacity={0.08} roughness={0.15} depthWrite={false} /></mesh>
      <mesh position={[0, 2.44, 0]}><boxGeometry args={[1.34, 0.045, 1.34]} /><meshStandardMaterial color="#81765e" metalness={0.75} roughness={0.35} /></mesh>
      {[-0.63, 0.63].flatMap((x) => [-0.63, 0.63].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 1.73, z]}><boxGeometry args={[0.025, 1.4, 0.025]} /><meshStandardMaterial color="#81765e" metalness={0.7} roughness={0.4} /></mesh>
      )))}
      <CasePlaque item={item} index={index} onSelect={onSelect} />
      <pointLight position={[0, 2.35, 0.4]} intensity={4} distance={3.5} color="#ffead0" />
    </group>
  );
}

const Treasury = memo(function Treasury({ featured, xray, onFeature, loadModels }: { featured: TreasuryObject | null; xray: boolean; onFeature: Props["onFeature"]; loadModels: boolean }) {
  const archCurve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.7, 0, 0),
    new THREE.Vector3(-0.7, 3.2, 0),
    new THREE.Vector3(-0.5, 3.8, 0),
    new THREE.Vector3(0, 4.05, 0),
    new THREE.Vector3(0.5, 3.8, 0),
    new THREE.Vector3(0.7, 3.2, 0),
    new THREE.Vector3(0.7, 0, 0),
  ]), []);

  return (
    <group>
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[9.8, 9.8, 8, 64, 1, true]} />
        <meshStandardMaterial color="#26332e" side={THREE.BackSide} roughness={0.9} />
      </mesh>
      <group position={[0, 2.55, -9.48]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[2.38, 2.38, 0.18, 64]} /><meshStandardMaterial color="#1c2522" metalness={0.7} roughness={0.47} /></mesh>
        {[1.95, 2.16, 2.34, 2.44].map((radius) => (
          <mesh key={radius} position={[0, 0, 0.12]}><torusGeometry args={[radius, radius === 2.34 ? 0.045 : 0.018, 8, 96]} /><meshStandardMaterial color="#8f805f" metalness={0.8} roughness={0.35} /></mesh>
        ))}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = i * Math.PI / 6;
          return <mesh key={i} position={[Math.sin(angle) * 2.25, Math.cos(angle) * 2.25, 0.16]}><sphereGeometry args={[0.045, 8, 8]} /><meshStandardMaterial color="#b4a078" metalness={0.8} roughness={0.35} /></mesh>;
        })}
        <mesh position={[0, 0, 0.15]}><torusGeometry args={[0.58, 0.035, 8, 48]} /><meshStandardMaterial color="#a7946c" metalness={0.8} roughness={0.35} /></mesh>
        {[0, Math.PI / 3, 2 * Math.PI / 3].map((angle) => <mesh key={angle} position={[0, 0, 0.16]} rotation={[0, 0, angle]}><boxGeometry args={[1.15, 0.025, 0.025]} /><meshStandardMaterial color="#a7946c" metalness={0.8} roughness={0.35} /></mesh>)}
      </group>
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[10, 10, 0.2, 64]} />
        <meshStandardMaterial color="#303c38" roughness={0.68} metalness={0.18} />
      </mesh>
      {[2.7, 4.4, 6.8, 9.2].map((radius) => (
        <mesh key={radius} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.64, 0]}>
          <ringGeometry args={[radius, radius + 0.025, 96]} />
          <meshStandardMaterial color="#707365" roughness={0.8} />
        </mesh>
      ))}
      {[1.95, 2.08, 4.25, 6.65].map((radius) => (
        <mesh key={radius} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.635, 0]}>
          <ringGeometry args={[radius, radius + 0.012, 96]} />
          <meshStandardMaterial color="#89795c" metalness={0.65} roughness={0.4} />
        </mesh>
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const angle = i * Math.PI * 2 / 16;
        return (
          <group key={i} position={[Math.sin(angle) * 9.2, -0.64, Math.cos(angle) * 9.2]} rotation={[0, angle, 0]}>
            <mesh position={[1.8, 2.25, 0.28]}><planeGeometry args={[3.15, 4.3]} /><meshStandardMaterial color="#1a2520" roughness={0.86} side={THREE.DoubleSide} /></mesh>
            <mesh position={[1.8, 0.34, -0.02]}><boxGeometry args={[3.25, 0.12, 0.16]} /><meshStandardMaterial color="#565e4d" roughness={0.72} /></mesh>
            <mesh position={[1.8, 4.28, -0.02]}><boxGeometry args={[3.25, 0.13, 0.16]} /><meshStandardMaterial color="#565e4d" roughness={0.72} /></mesh>
            <mesh position={[0, 2.4, 0]}><boxGeometry args={[0.32, 4.8, 0.32]} /><meshStandardMaterial color="#3a453c" roughness={0.75} metalness={0.18} /></mesh>
            <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.55, 0.32, 0.55]} /><meshStandardMaterial color="#50564a" roughness={0.75} /></mesh>
            <mesh position={[0, 4.75, 0]}><boxGeometry args={[0.55, 0.18, 0.55]} /><meshStandardMaterial color="#50564a" roughness={0.75} /></mesh>
            <mesh position={[0, 4.58, 0]}><boxGeometry args={[0.42, 0.035, 0.42]} /><meshStandardMaterial color="#81765e" metalness={0.75} roughness={0.4} /></mesh>
            <mesh position={[1.8, 0, -0.02]}><tubeGeometry args={[archCurve, 36, 0.085, 8, false]} /><meshStandardMaterial color="#777562" roughness={0.65} metalness={0.3} /></mesh>
          </group>
        );
      })}
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[1.7, 1.85, 0.75, 64]} />
        <meshStandardMaterial color="#303b34" roughness={0.55} metalness={0.3} />
      </mesh>
      {[-0.53, -0.36, -0.16].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[1.78, 1.78, 0.018, 96]} /><meshStandardMaterial color="#807353" metalness={0.8} roughness={0.38} /></mesh>)}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[1.82, 1.82, 0.09, 64]} />
        <meshStandardMaterial color="#424b41" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[0, -0.63, 0]}>
        <cylinderGeometry args={[2, 2.05, 0.1, 64]} />
        <meshStandardMaterial color="#111716" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.152, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.68, 1.7, 96]} />
        <meshStandardMaterial color="#99865f" metalness={0.8} roughness={0.32} />
      </mesh>
      <DaisMarkings />
      {treasuryObjects.map((item, index) => <DisplayObject key={item.id} item={item} index={index} featured={featured?.id === item.id} xray={xray} onSelect={onFeature} loadModel={loadModels} />)}
    </group>
  );
});

function PointerLight() {
  const light = useRef<THREE.PointLight>(null);
  useFrame(({ pointer }, delta) => {
    if (light.current) {
      light.current.position.x = THREE.MathUtils.damp(light.current.position.x, pointer.x * 4, 10, delta);
      light.current.position.y = THREE.MathUtils.damp(light.current.position.y, pointer.y * 3 + 2, 10, delta);
      light.current.position.z = 3;
    }
  });
  return <pointLight ref={light} color="#fff0c9" intensity={35} distance={9} />;
}

export default function CrownScene(props: Props) {
  const [loadModels, setLoadModels] = useState(props.featured === null);
  const onFeaturedReady = useCallback(() => setLoadModels(true), []);

  return (
    <Canvas camera={{ position: [4.1, 2.7, 5.7], fov: 42 }} dpr={[1, 1.5]} onPointerMissed={() => props.onSelect(null)} gl={{ antialias: true }} onCreated={({ gl }) => { gl.localClippingEnabled = true; }}>
      <Suspense fallback={null}>
        <color attach="background" args={["#111716"]} />
        <fog attach="fog" args={["#111716", 8, 20]} />
        <ambientLight intensity={props.penlight ? 0.12 : 0.45} />
        <spotLight position={[2, 7, 5]} angle={0.5} penumbra={1} intensity={props.penlight ? 0 : 65} color="#fff4dd" />
        <pointLight position={[-4, 3, 2]} intensity={props.penlight ? 0 : 18} color="#b4c6b7" />
        <pointLight position={[0, 4, -4]} intensity={props.penlight ? 0 : 16} color="#baad87" />
        {props.featured?.id === "crystal-skull" && !props.penlight && <pointLight position={[-2, 3, 2]} intensity={26} distance={8} color="#98ebee" />}
        {props.penlight && <PointerLight />}
        <Treasury featured={props.featured} xray={props.xray} onFeature={props.onFeature} loadModels={loadModels} />
        <Environment resolution={128} environmentIntensity={props.penlight ? 0.1 : 0.8}>
          <Lightformer intensity={3} position={[0, 5, 2]} scale={[5, 3, 1]} />
          <Lightformer intensity={2} position={[-5, 2, 1]} rotation={[0, Math.PI / 2, 0]} scale={[4, 3, 1]} />
          <Lightformer intensity={1.5} color="#d5ddcf" position={[4, 2, -3]} rotation={[0, -Math.PI / 2, 0]} scale={[3, 4, 1]} />
        </Environment>
        <ExhibitArrival key={props.featured?.id ?? "crown"}>
          {props.featured
            ? <Suspense fallback={null}><FeaturedObject item={props.featured} exploded={props.exploded} xray={props.xray} onSelect={props.onSelect} onReady={onFeaturedReady} /></Suspense>
            : <Crown {...props} />}
          <HotspotMarkers {...props} hotspots={props.featured?.hotspots ?? imperialCrown.hotspots} />
        </ExhibitArrival>
        <Sparkles count={24} scale={[5, 4, 3]} size={1.3} speed={0.18} opacity={0.3} color="#d8cbaa" />
        <CameraRig selected={props.selected} featured={props.featured} exploded={props.exploded} cameraRevision={props.cameraRevision} />
      </Suspense>
    </Canvas>
  );
}
