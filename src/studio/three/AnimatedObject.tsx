import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Html, TransformControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import type { Placement } from '../../lib/types';
import { useStudio } from '../store';
import { Furniture3D } from './Furniture3D';

const round = (value: number, digits = 3) => Number(value.toFixed(digits));

function setOpacity(root: THREE.Object3D, opacity: number) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      if (!material) return;
      const m = material as THREE.MeshStandardMaterial;
      m.transparent = true;
      m.opacity = opacity;
      m.depthWrite = opacity > 0.35;
    });
  });
}

/**
 * One object in the room: entrance/exit animation, selection affordances and
 * the interactive transform gizmo.
 */
export function AnimatedObject({ placement }: { placement: Placement }) {
  const selected = useStudio((state) => state.selected.includes(placement.id));
  const exiting = useStudio((state) => state.exiting.includes(placement.id));
  const transformMode = useStudio((state) => state.transformMode);
  const snapGrid = useStudio((state) => state.snapGrid);
  const updatePlacement = useStudio((state) => state.updatePlacement);
  const select = useStudio((state) => state.select);
  const beginHistory = useStudio((state) => state.beginHistory);
  const setPlacing = useStudio((state) => state.setPlacing);

  const outer = useRef<THREE.Group | null>(null);
  const anim = useRef<THREE.Group | null>(null);
  const progress = useRef(0);
  const [gizmoReady, setGizmoReady] = useState(false);
  const gl = useThree((state) => state.gl);

  const w = placement.width;
  const h = placement.height;
  const d = placement.depth;

  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.03, h + 0.03, d + 0.03)), [w, h, d]);
  useEffect(() => () => edges.dispose(), [edges]);

  const fading = useRef(false);
  useEffect(() => {
    if (!exiting || fading.current) return;
    fading.current = true;
    if (anim.current) setOpacity(anim.current, 1);
  }, [exiting]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = exiting ? 0 : 1;
    progress.current = THREE.MathUtils.damp(progress.current, target, exiting ? 7.5 : 5.2, dt);
    const p = THREE.MathUtils.clamp(progress.current, 0, 1);
    const eased = 1 - Math.pow(1 - p, 3);

    if (anim.current) {
      const settle = 0.76 + 0.24 * eased;
      anim.current.scale.setScalar(settle);
      anim.current.position.y = (1 - eased) * 0.16;
      anim.current.rotation.y = (1 - eased) * 0.1;
    }
    if (exiting && anim.current && fading.current) {
      setOpacity(anim.current, Math.max(0, p * 1.15 - 0.1));
    }
  });

  const commitTransform = () => {
    const object = outer.current;
    if (!object) return;
    updatePlacement(placement.id, {
      x: round(object.position.x),
      y: round(Math.max(0, object.position.y)),
      z: round(object.position.z),
      rotation: round(-object.rotation.y, 4),
      scale: round(Math.max(0.3, object.scale.x), 3),
    });
  };

  return (
    <>
      <group
        ref={(node) => {
          outer.current = node;
          if (node && !gizmoReady) setGizmoReady(true);
        }}
        position={[placement.x, placement.y, placement.z]}
        rotation={[0, -placement.rotation, 0]}
        scale={placement.scale || 1}
        onPointerDown={(event) => {
          if (exiting) return;
          event.stopPropagation();
          select([placement.id]);
          beginHistory();
          setPlacing(null);
        }}
        onPointerOver={(event) => {
          if (exiting) return;
          event.stopPropagation();
          gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          gl.domElement.style.cursor = 'default';
        }}
      >
        <group ref={anim}>
          <Furniture3D placement={placement} selected={selected} />
        </group>
      </group>

      {selected && !exiting && (
        <group position={[placement.x, placement.y, placement.z]} rotation={[0, -placement.rotation, 0]}>
          <lineSegments geometry={edges} position={[0, h / 2, 0]} renderOrder={3}>
            <lineBasicMaterial color="#C9A464" transparent opacity={0.85} depthTest={false} />
          </lineSegments>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} renderOrder={2}>
            <ringGeometry args={[Math.max(w, d) * 0.55, Math.max(w, d) * 0.58, 64]} />
            <meshBasicMaterial color="#C9A464" transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <Html center distanceFactor={7} position={[0, h + 0.24, 0]} className="pointer-events-none select-none">
            <div className="whitespace-nowrap bg-charcoal/90 px-2 py-0.5 text-[10px] tracking-[0.08em] text-ivory" dir="ltr">
              {w.toFixed(2)} × {d.toFixed(2)} × {h.toFixed(2)} m
            </div>
          </Html>
        </group>
      )}

      {selected && !exiting && gizmoReady && outer.current && (
        <TransformControls
          object={outer.current}
          mode={transformMode}
          size={0.75}
          translationSnap={snapGrid ? 0.05 : null}
          rotationSnap={snapGrid ? Math.PI / 36 : null}
          onObjectChange={commitTransform}
          onMouseUp={commitTransform}
        />
      )}

    </>
  );
}
