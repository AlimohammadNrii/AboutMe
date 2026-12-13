import { useMemo } from 'react';
import * as THREE from 'three';
import type { Room } from '../../lib/types';
import { MATERIAL_BY_ID } from '../../data/materials';
import { wallSpans, wallsOf } from '../../lib/geometry';
import { surfaceKindOf, surfaceMaterial } from './pbr';
import { scaleUV } from './models/core';

function shapeOf(points: [number, number][]) {
  const shape = new THREE.Shape();
  points.forEach(([x, z], index) => {
    if (index === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();
  return shape;
}

const TILE = 0.85; // texture repeats per metre

/**
 * Walls are rendered as single inward-facing planes. From an orbit camera
 * outside the room the near walls are back-facing and culled, so the interior
 * stays visible — the standard "dollhouse" interior view. Openings are real
 * holes with lintels, sills, frames and glass.
 */
export function RoomMesh({
  room,
  showCeiling,
  showWalls = true,
}: {
  room: Room;
  showCeiling: boolean;
  showWalls?: boolean;
}) {
  const segments = useMemo(() => wallsOf(room.points), [room.points]);
  const shape = useMemo(() => shapeOf(room.points), [room.points]);
  const floorMaterial = MATERIAL_BY_ID[room.floorMaterial];
  const wallMaterial = MATERIAL_BY_ID[room.wallMaterial];

  const floorGeo = useMemo(() => scaleUV(new THREE.ShapeGeometry(shape, 12), TILE, TILE), [shape]);
  const ceilingGeo = useMemo(() => new THREE.ShapeGeometry(shape, 12), [shape]);

  const floorMat = useMemo(
    () =>
      surfaceMaterial({
        kind: surfaceKindOf(room.floorMaterial, 'wood'),
        color: floorMaterial?.color ?? '#C9A579',
        secondary: floorMaterial?.secondary,
        roughness: floorMaterial?.roughness ?? 0.5,
        metalness: floorMaterial?.metalness ?? 0,
        clearcoat: 0.25,
        clearcoatRoughness: 0.35,
        bumpScale: 0.012,
      }),
    [room.floorMaterial, floorMaterial],
  );

  const wallMat = useMemo(
    () =>
      surfaceMaterial({
        kind: surfaceKindOf(room.wallMaterial, 'plaster'),
        color: room.wallColor || wallMaterial?.color || '#EFE7DA',
        secondary: wallMaterial?.secondary,
        roughness: wallMaterial?.roughness ?? 0.92,
        bumpScale: 0.004,
      }),
    [room.wallMaterial, room.wallColor, wallMaterial],
  );

  const ceilingMat = useMemo(
    () => surfaceMaterial({ kind: 'plaster', color: room.ceilingColor, roughness: 0.95, bumpScale: 0.002, side: THREE.BackSide }),
    [room.ceilingColor],
  );

  const trimMat = useMemo(() => surfaceMaterial({ kind: 'plaster', color: '#F7F3EC', roughness: 0.55 }), []);
  const darkTrim = useMemo(() => surfaceMaterial({ kind: 'metal', color: '#2C2925', roughness: 0.42, metalness: 0.55 }), []);
  const glassMat = useMemo(
    () => surfaceMaterial({ kind: 'glass', color: '#DCE7E6', opacity: 0.3, transparent: true, side: THREE.DoubleSide }),
    [],
  );

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} geometry={floorGeo} material={floorMat} receiveShadow />

      {showCeiling && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, room.height, 0]} geometry={ceilingGeo} material={ceilingMat} />}

      {showWalls &&
        segments.map((segment) => {
          const spans = wallSpans(segment, room.doors, room.windows);
          const doors = room.doors.filter((door) => door.edge === segment.index);
          const windows = room.windows.filter((win) => win.edge === segment.index);
          const rotationY = Math.atan2(segment.normal[0], segment.normal[1]);

          const pointAt = (offset: number): [number, number] => [
            segment.a[0] + Math.cos(segment.angle) * offset,
            segment.a[1] + Math.sin(segment.angle) * offset,
          ];

          return (
            <group key={segment.index}>
              {spans.map((span, index) => {
                const length = span.end - span.start;
                if (length <= 0.001) return null;
                const [x, z] = pointAt((span.start + span.end) / 2);
                const geometry = scaleUV(new THREE.PlaneGeometry(length, room.height), length * TILE, room.height * TILE);
                return (
                  <mesh
                    key={index}
                    position={[x, room.height / 2, z]}
                    rotation={[0, rotationY, 0]}
                    geometry={geometry}
                    material={wallMat}
                    receiveShadow
                  />
                );
              })}

              {[...doors, ...windows].map((opening) => {
                const isDoor = 'swing' in opening;
                const sill = isDoor ? 0 : 'sill' in opening ? opening.sill : 0.9;
                const top = sill + opening.height;
                const lintel = room.height - top;
                const [x, z] = pointAt(opening.offset);
                return (
                  <group key={opening.id}>
                    {lintel > 0.01 && (
                      <mesh
                        position={[x, top + lintel / 2, z]}
                        rotation={[0, rotationY, 0]}
                        geometry={scaleUV(new THREE.PlaneGeometry(opening.width, lintel), opening.width * TILE, lintel * TILE)}
                        material={wallMat}
                        receiveShadow
                      />
                    )}
                    {!isDoor && sill > 0.01 && (
                      <mesh
                        position={[x, sill / 2, z]}
                        rotation={[0, rotationY, 0]}
                        geometry={scaleUV(new THREE.PlaneGeometry(opening.width, sill), opening.width * TILE, sill * TILE)}
                        material={wallMat}
                        receiveShadow
                      />
                    )}

                    {/* reveal + frame */}
                    <group position={[x, 0, z]} rotation={[0, rotationY, 0]}>
                      {[
                        { pos: [-opening.width / 2, sill + opening.height / 2, 0] as [number, number, number], size: [0.06, opening.height, 0.14] as [number, number, number] },
                        { pos: [opening.width / 2, sill + opening.height / 2, 0] as [number, number, number], size: [0.06, opening.height, 0.14] as [number, number, number] },
                        { pos: [0, top, 0] as [number, number, number], size: [opening.width, 0.06, 0.14] as [number, number, number] },
                        { pos: [0, sill, 0] as [number, number, number], size: [opening.width, 0.06, 0.14] as [number, number, number] },
                      ].map((bar, barIndex) => (
                        <mesh key={barIndex} position={bar.pos} material={darkTrim} castShadow>
                          <boxGeometry args={bar.size} />
                        </mesh>
                      ))}

                      {isDoor ? (
                        <>
                          <mesh position={[opening.width / 2 - 0.02, opening.height / 2, 0.02]} rotation={[0, -0.7, 0]} material={trimMat} castShadow>
                            <boxGeometry args={[opening.width - 0.06, opening.height - 0.06, 0.045]} />
                          </mesh>
                          <mesh position={[opening.width / 2 - 0.12, 1.02, 0.06]} rotation={[0, -0.7, 0]} material={darkTrim}>
                            <boxGeometry args={[0.02, 0.02, 0.14]} />
                          </mesh>
                        </>
                      ) : (
                        <>
                          <mesh position={[0, sill + opening.height / 2, 0]} geometry={new THREE.PlaneGeometry(opening.width - 0.06, opening.height - 0.06)} material={glassMat} />
                          <mesh position={[0, sill - 0.02, 0.06]} material={trimMat} castShadow receiveShadow>
                            <boxGeometry args={[opening.width + 0.08, 0.035, 0.2]} />
                          </mesh>
                        </>
                      )}
                    </group>
                  </group>
                );
              })}

              {/* skirting board */}
              {spans.map((span, index) => {
                const length = span.end - span.start;
                if (length <= 0.01) return null;
                const [x, z] = pointAt((span.start + span.end) / 2);
                return (
                  <mesh key={`s${index}`} position={[x, 0.05, z]} rotation={[0, rotationY, 0]} material={trimMat} castShadow receiveShadow>
                    <boxGeometry args={[length, 0.1, 0.02]} />
                  </mesh>
                );
              })}
            </group>
          );
        })}
    </group>
  );
}
