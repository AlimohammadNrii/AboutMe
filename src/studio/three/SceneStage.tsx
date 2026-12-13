import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Html, OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Placement, Room } from '../../lib/types';
import { useStudio, type CameraMode } from '../store';
import { roomBounds } from '../placement';
import { RoomMesh } from './RoomMesh';
import { AnimatedObject } from './AnimatedObject';

const LAMP_KINDS = ['pendant', 'chandelier', 'ceiling-light', 'track-light', 'floor-lamp', 'table-lamp', 'sconce', 'led-strip', 'outdoor-light'];

/** Warm interior light temperature → linear colour. */
export function kelvinColor(kelvin: number) {
  const stops: [number, string][] = [
    [2000, '#FF9E58'],
    [2700, '#FFC089'],
    [3200, '#FFD8B0'],
    [4000, '#FFE9D4'],
    [5000, '#FFF6EC'],
  ];
  if (kelvin <= stops[0][0]) return new THREE.Color(stops[0][1]);
  for (let i = 1; i < stops.length; i++) {
    if (kelvin <= stops[i][0]) {
      const [k0, c0] = stops[i - 1];
      const [k1, c1] = stops[i];
      const t = (kelvin - k0) / (k1 - k0);
      return new THREE.Color(c0).lerp(new THREE.Color(c1), t);
    }
  }
  return new THREE.Color(stops[stops.length - 1][1]);
}

function StudioEnvironment({ night, daylight }: { night: boolean; daylight: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const environment = new RoomEnvironment();
    const target = pmrem.fromScene(environment, 0.04);
    scene.environment = target.texture;
    environment.dispose();
    pmrem.dispose();
    return () => {
      target.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);

  useEffect(() => {
    scene.environmentIntensity = night ? 0.22 : 0.35 + daylight * 0.65;
  }, [scene, night, daylight]);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 8;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, night ? '#141110' : '#F6F0E6');
    gradient.addColorStop(0.65, night ? '#1B1713' : '#E4DACA');
    gradient.addColorStop(1, night ? '#0D0B0A' : '#CFC5B5');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 8, 256);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    scene.background = texture;
    return () => {
      texture.dispose();
      scene.background = null;
    };
  }, [scene, night]);

  return null;
}

function cameraFor(mode: CameraMode, room: Room, bounds: ReturnType<typeof roomBounds>) {
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cz = (bounds.minZ + bounds.maxZ) / 2;
  const span = Math.max(bounds.width, bounds.depth);
  const distance = span * 1.1 + 2.6;
  const h = room.height;
  switch (mode) {
    case 'top':
      return { pos: new THREE.Vector3(cx, span * 1.55 + 3.4, cz + 0.02), target: new THREE.Vector3(cx, 0, cz), fov: 40 };
    case 'front':
      return { pos: new THREE.Vector3(cx, h * 0.62, bounds.maxZ + distance), target: new THREE.Vector3(cx, h * 0.42, cz), fov: 44 };
    case 'side':
      return { pos: new THREE.Vector3(bounds.maxX + distance, h * 0.62, cz), target: new THREE.Vector3(cx, h * 0.42, cz), fov: 44 };
    case 'walk':
      return {
        pos: new THREE.Vector3(cx, 1.62, bounds.maxZ - Math.min(0.9, bounds.depth * 0.22)),
        target: new THREE.Vector3(cx, 1.5, bounds.minZ + 0.2),
        fov: 72,
      };
    default:
      return {
        pos: new THREE.Vector3(cx + distance * 0.72, h * 1.15 + 2.1, bounds.maxZ + distance * 0.78),
        target: new THREE.Vector3(cx, h * 0.38, cz),
        fov: 42,
      };
  }
}

function CameraRig({ room, controls }: { room: Room; controls: MutableRefObject<any> }) {
  const threeCamera = useThree((state) => state.camera);
  const mode = useStudio((state) => state.camera);
  const bounds = useMemo(() => roomBounds(room), [room]);
  const animation = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; t: number } | null>(null);

  useEffect(() => {
    const { pos, target, fov } = cameraFor(mode, room, bounds);
    if (threeCamera instanceof THREE.PerspectiveCamera && Math.abs(threeCamera.fov - fov) > 0.01) {
      threeCamera.fov = fov;
      threeCamera.updateProjectionMatrix();
    }
    animation.current = { pos, target, t: 0 };
  }, [mode, room, bounds, threeCamera]);

  useFrame((_, delta) => {
    const state = animation.current;
    if (!state || !controls.current) return;
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-dt * 6.5);
    threeCamera.position.lerp(state.pos, k);
    controls.current.target.lerp(state.target, k);
    controls.current.update();
    state.t += dt;
    if (threeCamera.position.distanceTo(state.pos) < 0.015 || state.t > 2.5) animation.current = null;
  });

  return null;
}

function WalkControls({ room, controls }: { room: Room; controls: MutableRefObject<any> }) {
  const threeCamera = useThree((state) => state.camera);
  const mode = useStudio((state) => state.camera);
  const bounds = useMemo(() => roomBounds(room), [room]);
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = true;
    };
    const up = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((_, delta) => {
    if (mode !== 'walk') return;
    const dt = Math.min(delta, 0.05);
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
    if (move.lengthSq() === 0) return;
    move.normalize().multiplyScalar(2.4 * dt);
    const next = threeCamera.position.clone().add(move);
    next.x = THREE.MathUtils.clamp(next.x, bounds.minX + 0.3, bounds.maxX - 0.3);
    next.z = THREE.MathUtils.clamp(next.z, bounds.minZ + 0.3, bounds.maxZ - 0.3);
    next.y = 1.62;
    const shift = next.clone().sub(threeCamera.position);
    threeCamera.position.copy(next);
    if (controls.current) {
      controls.current.target.add(shift);
      controls.current.update();
    }
  });

  return null;
}

function Lights({ room, placements }: { room: Room; placements: Placement[] }) {
  const quality = useStudio((state) => state.quality);
  const bounds = useMemo(() => roomBounds(room), [room]);
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cz = (bounds.minZ + bounds.maxZ) / 2;
  const lighting = room.lighting;
  const night = !!lighting.night;
  const daylight = lighting.daylight ?? 0.85;
  const warmth = lighting.warmth ?? 2700;
  const exposure = lighting.exposure ?? (night ? 0.95 : 1.05);
  const azimuth = ((lighting.sunAzimuth ?? 40) * Math.PI) / 180;
  const sunHeight = Math.max(bounds.width, bounds.depth) * 0.9 + room.height * 1.4;

  const shadowSize = quality === 'high' ? 2048 : quality === 'balanced' ? 1536 : 1024;
  const span = Math.max(bounds.width, bounds.depth) * 0.85 + 3;

  const lampIntensity = (lighting.lampIntensity ?? 1) * (night ? 16 : 5);

  return (
    <>
      <ambientLight intensity={night ? 0.1 : 0.22 + daylight * 0.18} color={night ? '#7E90B4' : '#FFF3E4'} />
      <hemisphereLight
        intensity={night ? 0.08 : 0.25 + daylight * 0.35}
        color={night ? '#2B3A52' : '#FFF7EC'}
        groundColor={night ? '#1A1512' : '#B9A88F'}
      />
      <directionalLight
        position={[cx + Math.cos(azimuth) * sunHeight, sunHeight, cz + Math.sin(azimuth) * sunHeight]}
        intensity={night ? 0.16 : 0.6 + daylight * 2.4}
        color={night ? '#9FB6DA' : kelvinColor(4200 + (1 - daylight) * 1400).getStyle()}
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-near={0.5}
        shadow-camera-far={sunHeight * 3 + 10}
        shadow-bias={-0.0004}
        shadow-normalBias={0.022}
        shadow-radius={3}
      />
      {exposure > 0 && <ExposureSync exposure={exposure} />}

      {lighting.lamps &&
        placements
          .filter((placement) => LAMP_KINDS.includes(placement.kind))
          .map((placement) => {
            const hanging = ['pendant', 'chandelier', 'ceiling-light', 'track-light'].includes(placement.kind);
            const y = hanging ? placement.y - placement.height * 0.45 : placement.y + placement.height * 0.82;
            return (
              <pointLight
                key={placement.id}
                position={[placement.x, Math.max(0.35, y), placement.z]}
                intensity={lampIntensity}
                distance={Math.max(4, placement.height * 5)}
                decay={2}
                color={kelvinColor(warmth).getStyle()}
                castShadow={quality === 'high' && hanging}
                shadow-mapSize-width={512}
                shadow-mapSize-height={512}
                shadow-bias={-0.002}
              />
            );
          })}
    </>
  );
}

function ExposureSync({ exposure }: { exposure: number }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.toneMappingExposure = exposure;
  }, [gl, exposure]);
  return null;
}

function Guides({ room, placement }: { room: Room; placement: Placement }) {
  const thickness = room.wallThickness || 0.12;
  const bounds = roomBounds(room);
  const inner = {
    minX: bounds.minX + thickness,
    maxX: bounds.maxX - thickness,
    minZ: bounds.minZ + thickness,
    maxZ: bounds.maxZ - thickness,
  };
  const gaps = [
    { key: 'w', distance: placement.x - placement.width / 2 - inner.minX, from: [inner.minX, placement.z] as [number, number], to: [placement.x - placement.width / 2, placement.z] as [number, number] },
    { key: 'e', distance: inner.maxX - placement.x - placement.width / 2, from: [placement.x + placement.width / 2, placement.z] as [number, number], to: [inner.maxX, placement.z] as [number, number] },
    { key: 'n', distance: placement.z - placement.depth / 2 - inner.minZ, from: [placement.x, inner.minZ] as [number, number], to: [placement.x, placement.z - placement.depth / 2] as [number, number] },
    { key: 's', distance: inner.maxZ - placement.z - placement.depth / 2, from: [placement.x, placement.z + placement.depth / 2] as [number, number], to: [placement.x, inner.maxZ] as [number, number] },
  ];

  const geometries = useMemo(
    () =>
      gaps.map((gap) =>
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(gap.from[0], 0.02, gap.from[1]),
          new THREE.Vector3(gap.to[0], 0.02, gap.to[1]),
        ]),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gaps.map((gap) => `${gap.from[0]},${gap.from[1]},${gap.to[0]},${gap.to[1]}`).join('|')],
  );

  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);

  return (
    <>
      {gaps.map((gap, index) => {
        const mid: [number, number, number] = [(gap.from[0] + gap.to[0]) / 2, 0.12, (gap.from[1] + gap.to[1]) / 2];
        return (
          <group key={gap.key}>
            <lineSegments geometry={geometries[index]}>
              <lineBasicMaterial color="#C9A464" transparent opacity={0.8} />
            </lineSegments>
            <Html center position={mid} distanceFactor={9} className="pointer-events-none select-none">
              <div className="bg-charcoal/85 px-1 py-0.5 text-[9px] text-ivory" dir="ltr">
                {Math.max(0, gap.distance).toFixed(2)} m
              </div>
            </Html>
          </group>
        );
      })}
    </>
  );
}

function InteractionPlane({ room }: { room: Room }) {
  const bounds = useMemo(() => roomBounds(room), [room]);
  const placing = useStudio((state) => state.placing);
  const setPlacing = useStudio((state) => state.setPlacing);
  const updatePlacement = useStudio((state) => state.updatePlacement);
  const select = useStudio((state) => state.select);
  const placements = useStudio((state) => state.placements);
  const placement = placements.find((item) => item.id === placing);
  const thickness = room.wallThickness || 0.12;
  const inner = {
    minX: bounds.minX + thickness,
    maxX: bounds.maxX - thickness,
    minZ: bounds.minZ + thickness,
    maxZ: bounds.maxZ - thickness,
  };

  const move = (point: THREE.Vector3) => {
    if (!placement) return;
    const halfW = placement.width / 2;
    const halfD = placement.depth / 2;
    const x = THREE.MathUtils.clamp(point.x, inner.minX + halfW, inner.maxX - halfW);
    const z = THREE.MathUtils.clamp(point.z, inner.minZ + halfD, inner.maxZ - halfD);
    updatePlacement(placement.id, {
      x: Number((Math.round(x * 20) / 20).toFixed(3)),
      z: Number((Math.round(z * 20) / 20).toFixed(3)),
    });
  };

  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(bounds.minX + bounds.maxX) / 2, 0.001, (bounds.minZ + bounds.maxZ) / 2]}
        onPointerMove={(event) => {
          if (placing) {
            event.stopPropagation();
            move(event.point);
          }
        }}
        onPointerDown={(event) => {
          event.stopPropagation();
          if (placing) setPlacing(null);
          else select([]);
        }}
      >
        <planeGeometry args={[bounds.width + 6, bounds.depth + 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {placement && <Guides room={room} placement={placement} />}
    </>
  );
}

export function SceneStage({ room }: { room: Room }) {
  const placements = useStudio((state) => state.placements);
  const cameraMode = useStudio((state) => state.camera);
  const controls = useRef<any>(null);
  const roomPlacements = useMemo(
    () => placements.filter((placement) => placement.roomId === room.id),
    [placements, room.id],
  );
  const bounds = useMemo(() => roomBounds(room), [room]);
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cz = (bounds.minZ + bounds.maxZ) / 2;

  return (
    <>
      <StudioEnvironment night={!!room.lighting.night} daylight={room.lighting.daylight ?? 0.85} />
      <Lights room={room} placements={roomPlacements} />
      <CameraRig room={room} controls={controls} />
      <WalkControls room={room} controls={controls} />

      <RoomMesh room={room} showCeiling={cameraMode === 'walk' || !!room.lighting.night} />

      {roomPlacements.map((placement) => (
        <AnimatedObject key={placement.id} placement={placement} />
      ))}

      <InteractionPlane room={room} />

      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.7}
        zoomSpeed={0.8}
        panSpeed={0.7}
        minDistance={0.6}
        maxDistance={Math.max(bounds.width, bounds.depth) * 4 + 10}
        maxPolarAngle={Math.PI / 2.02}
        target={[cx, room.height * 0.4, cz]}
      />
    </>
  );
}
