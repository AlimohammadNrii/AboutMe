import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { roomBounds } from './placement';
import { RoomMesh } from './three/RoomMesh';
import { Furniture3D } from './three/Furniture3D';

function SceneContents({ roomId }: { roomId: string }) {
  const { rooms, placements, selected, camera, updatePlacement, select, beginHistory } = useStudio();
  const room = rooms.find((r) => r.id === roomId);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controls = useRef<any>(null);
  const { camera: threeCamera, gl } = useThree();
  const [dragging, setDragging] = useState<string | null>(null);
  const keys = useRef<Record<string, boolean>>({});

  const bounds = room ? roomBounds(room) : { minX: 0, maxX: 4, minZ: 0, maxZ: 4, width: 4, depth: 4 };
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cz = (bounds.minZ + bounds.maxZ) / 2;
  const roomHeight = room?.height ?? 2.8;
  const roomPlacements = placements.filter((p) => p.roomId === roomId);

  useEffect(() => {
    const controlsRef = controls.current;
    if (!controlsRef || !room) return;
    const distance = Math.max(bounds.width, bounds.depth) * 1.25 + 2;
    const target = new THREE.Vector3(cx, roomHeight * 0.45, cz);
    switch (camera) {
      case 'top':
        threeCamera.position.set(cx, Math.max(bounds.width, bounds.depth) * 1.6 + 3, cz + 0.01);
        target.set(cx, 0, cz);
        break;
      case 'front':
        threeCamera.position.set(cx, roomHeight * 0.6, bounds.maxZ + distance);
        break;
      case 'side':
        threeCamera.position.set(bounds.maxX + distance, roomHeight * 0.6, cz);
        break;
      case 'walk':
        threeCamera.position.set(cx, 1.62, cz + Math.min(0.9, bounds.depth * 0.22));
        target.set(cx, 1.45, bounds.minZ + 0.15);
        break;
      default:
        threeCamera.position.set(cx + distance * 0.7, roomHeight * 1.35 + 1.2, bounds.maxZ + distance * 0.75);
        target.set(cx, roomHeight * 0.4, cz);
    }
    if (threeCamera instanceof THREE.PerspectiveCamera) {
      const nextFov = camera === 'walk' ? 70 : 46;
      if (Math.abs(threeCamera.fov - nextFov) > 0.01) {
        threeCamera.fov = nextFov;
        threeCamera.updateProjectionMatrix();
      }
    }
    controlsRef.target.copy(target);
    controlsRef.update();
  }, [camera, roomId, cx, cz, bounds.width, bounds.depth, bounds.maxX, bounds.maxZ, bounds.minZ, roomHeight, threeCamera, room]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true;
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    if (camera !== 'walk') return;
    let frame = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const controlsRef = controls.current;
      if (controlsRef) {
        const delta = clock.getDelta();
        const speed = 2.2 * delta;
        const direction = new THREE.Vector3();
        threeCamera.getWorldDirection(direction);
        direction.y = 0;
        direction.normalize();
        const right = new THREE.Vector3().crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();
        const move = new THREE.Vector3();
        if (keys.current['w'] || keys.current['arrowup']) move.add(direction);
        if (keys.current['s'] || keys.current['arrowdown']) move.sub(direction);
        if (keys.current['a'] || keys.current['arrowleft']) move.sub(right);
        if (keys.current['d'] || keys.current['arrowright']) move.add(right);
        if (move.lengthSq() > 0) {
          move.normalize().multiplyScalar(speed);
          threeCamera.position.add(move);
          controlsRef.target.add(move);
          threeCamera.position.y = 1.62;
          controlsRef.update();
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [camera, threeCamera]);

  useEffect(() => {
    const up = () => setDragging(null);
    window.addEventListener('pointerup', up);
    return () => window.removeEventListener('pointerup', up);
  }, []);

  if (!room) return null;
  const lighting = room.lighting;
  const night = lighting.night;
  const daylight = lighting.daylight ?? 0.85;

  return (
    <>
      <color attach="background" args={[night ? '#15120F' : '#EDE6DA']} />
      <fog attach="fog" args={[night ? '#15120F' : '#EDE6DA', 18, 42]} />

      <ambientLight intensity={night ? 0.18 : 0.35 + daylight * 0.35} color={night ? '#8FA3C0' : '#FFF6E8'} />
      <hemisphereLight intensity={night ? 0.12 : 0.35} groundColor="#C9A579" color="#FBF3E2" />
      <directionalLight
        position={[cx + 6, 9, cz + 5]}
        intensity={night ? 0.18 : 1.4 * daylight + 0.2}
        color={night ? '#AFC6E8' : lighting.warmth < 2900 ? '#FFE2B8' : '#FFF6EA'}
        castShadow
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0004}
      />

      {lighting.lamps &&
        roomPlacements
          .filter((p) => ['pendant', 'chandelier', 'ceiling-light', 'floor-lamp', 'table-lamp', 'sconce'].includes(p.kind))
          .map((p) => (
            <pointLight
              key={p.id}
              position={[p.x, p.y + p.height * 0.5, p.z]}
              intensity={night ? 2.6 : 1.1}
              distance={7}
              decay={2}
              color={lighting.warmth <= 2800 ? '#FFD3A0' : lighting.warmth <= 3400 ? '#FFE8CC' : '#E8F0FF'}
            />
          ))}

      <RoomMesh room={room} showCeiling={camera === 'walk' || night} />

      {roomPlacements.map((placement) => (
        <group
          key={placement.id}
          onPointerDown={(e) => {
            e.stopPropagation();
            select([placement.id]);
            beginHistory();
            setDragging(placement.id);
            gl.domElement.style.cursor = 'grabbing';
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            gl.domElement.style.cursor = 'grab';
          }}
          onPointerOut={() => {
            gl.domElement.style.cursor = 'default';
          }}
        >
          <Furniture3D placement={placement} selected={selected.includes(placement.id)} />
        </group>
      ))}

      {/* invisible drag plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[cx, 0.002, cz]}
        visible={false}
        onPointerMove={(e) => {
          if (!dragging) return;
          e.stopPropagation();
          const next = { x: Number(e.point.x.toFixed(3)), z: Number(e.point.z.toFixed(3)) };
          const clamped = {
            x: Math.min(Math.max(next.x, bounds.minX + 0.1), bounds.maxX - 0.1),
            z: Math.min(Math.max(next.z, bounds.minZ + 0.1), bounds.maxZ - 0.1),
          };
          updatePlacement(dragging, clamped);
        }}
        onPointerUp={() => setDragging(null)}
      >
        <planeGeometry args={[bounds.width + 4, bounds.depth + 4]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={1.2}
        maxDistance={32}
        maxPolarAngle={Math.PI / 2.02}
        target={[cx, roomHeight * 0.4, cz]}
      />
    </>
  );
}

export function Scene3D() {
  const { rooms, activeRoomId, camera } = useStudio();
  const { fa } = useI18n();
  const room = rooms.find((r) => r.id === activeRoomId);

  if (!room) {
    return (
      <div className="flex h-full items-center justify-center bg-[#EDE6DA] text-sm text-stone">
        {fa ? 'ابتدا یک اتاق اضافه کنید.' : 'Add a room to see it in 3D.'}
      </div>
    );
  }

  const bounds = roomBounds(room);

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{
          position: [bounds.width * 1.6, 3.4, bounds.depth * 2.2],
          fov: camera === 'walk' ? 68 : 46,
          near: 0.05,
          far: 120,
        }}
      >
        <Suspense fallback={null}>
          <SceneContents roomId={room.id} />
        </Suspense>
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-3 flex gap-2 text-[10px] uppercase tracking-[0.16em] text-charcoal/50">
        <span className="bg-cream/85 px-2 py-1">{room.name}</span>
        <span className="bg-cream/85 px-2 py-1" dir="ltr">
          {room.width.toFixed(2)} × {room.depth.toFixed(2)} × {room.height.toFixed(2)} m
        </span>
      </div>
      {camera === 'walk' && (
        <div className="pointer-events-none absolute bottom-3 right-3 bg-cream/85 px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-charcoal/50">
          WASD / arrows
        </div>
      )}
    </div>
  );
}
