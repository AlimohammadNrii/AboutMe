import { useMemo } from 'react';
import * as THREE from 'three';
import type { Room } from '../../lib/types';
import { MATERIAL_BY_ID } from '../../data/materials';
import { wallSpans, wallsOf } from '../../lib/geometry';
import { textureFor } from './textures';

function shapeOf(points: [number, number][]) {
  const shape = new THREE.Shape();
  points.forEach(([x, z], index) => {
    if (index === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();
  return shape;
}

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

  const floorMap = useMemo(
    () =>
      textureFor(
        room.floorMaterial,
        floorMaterial?.color ?? '#C9A579',
        floorMaterial?.texture ?? 'wood',
        floorMaterial?.secondary,
      ),
    [room.floorMaterial, floorMaterial],
  );

  const wallMap = useMemo(
    () =>
      textureFor(
        room.wallMaterial,
        room.wallColor || wallMaterial?.color || '#EFE7DA',
        wallMaterial?.texture ?? 'paint',
        wallMaterial?.secondary,
      ),
    [room.wallMaterial, room.wallColor, wallMaterial],
  );

  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <shapeGeometry args={[shape]} />
        <meshStandardMaterial
          map={floorMap}
          color={floorMaterial?.color ?? '#C9A579'}
          roughness={floorMaterial?.roughness ?? 0.55}
          metalness={floorMaterial?.metalness ?? 0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ceiling — visible from below, only in walkthrough or night mode */}
      {showCeiling && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, room.height, 0]}>
          <shapeGeometry args={[shape]} />
          <meshStandardMaterial color={room.ceilingColor} roughness={0.9} side={THREE.BackSide} />
        </mesh>
      )}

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
                return (
                  <mesh key={index} position={[x, room.height / 2, z]} rotation={[0, rotationY, 0]} receiveShadow>
                    <planeGeometry args={[length, room.height]} />
                    <meshStandardMaterial
                      map={wallMap}
                      color={room.wallColor}
                      roughness={wallMaterial?.roughness ?? 0.9}
                      metalness={0}
                      side={THREE.FrontSide}
                    />
                  </mesh>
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
                      <mesh position={[x, top + lintel / 2, z]} rotation={[0, rotationY, 0]} receiveShadow>
                        <planeGeometry args={[opening.width, lintel]} />
                        <meshStandardMaterial
                          map={wallMap}
                          color={room.wallColor}
                          roughness={0.9}
                          side={THREE.FrontSide}
                        />
                      </mesh>
                    )}
                    {!isDoor && sill > 0.01 && (
                      <mesh position={[x, sill / 2, z]} rotation={[0, rotationY, 0]} receiveShadow>
                        <planeGeometry args={[opening.width, sill]} />
                        <meshStandardMaterial
                          map={wallMap}
                          color={room.wallColor}
                          roughness={0.9}
                          side={THREE.FrontSide}
                        />
                      </mesh>
                    )}

                    {/* frame: four slim bars around the opening */}
                    <group position={[x, 0, z]} rotation={[0, rotationY, 0]}>
                      {[
                        { pos: [-opening.width / 2, sill + opening.height / 2, 0] as [number, number, number], size: [0.05, opening.height, 0.09] as [number, number, number] },
                        { pos: [opening.width / 2, sill + opening.height / 2, 0] as [number, number, number], size: [0.05, opening.height, 0.09] as [number, number, number] },
                        { pos: [0, top, 0] as [number, number, number], size: [opening.width, 0.05, 0.09] as [number, number, number] },
                        { pos: [0, sill, 0] as [number, number, number], size: [opening.width, 0.05, 0.09] as [number, number, number] },
                      ].map((bar, barIndex) => (
                        <mesh key={barIndex} position={bar.pos} castShadow>
                          <boxGeometry args={bar.size} />
                          <meshStandardMaterial color={isDoor ? '#8B6B4C' : '#3A352E'} roughness={0.5} />
                        </mesh>
                      ))}

                      {isDoor ? (
                        <mesh
                          position={[opening.width / 2 - 0.02, opening.height / 2, 0.02]}
                          rotation={[0, -0.7, 0]}
                          castShadow
                        >
                          <boxGeometry args={[opening.width - 0.06, opening.height - 0.06, 0.04]} />
                          <meshStandardMaterial color="#EFE7DA" roughness={0.6} />
                        </mesh>
                      ) : (
                        <mesh position={[0, sill + opening.height / 2, 0]}>
                          <planeGeometry args={[opening.width - 0.06, opening.height - 0.06]} />
                          <meshPhysicalMaterial
                            color="#DDE3E0"
                            transparent
                            opacity={0.32}
                            roughness={0.05}
                            metalness={0.1}
                            transmission={0.6}
                            side={THREE.DoubleSide}
                          />
                        </mesh>
                      )}
                    </group>
                  </group>
                );
              })}

              {/* skirting */}
              {spans.map((span, index) => {
                const length = span.end - span.start;
                if (length <= 0.01) return null;
                const [x, z] = pointAt((span.start + span.end) / 2);
                return (
                  <mesh key={`s${index}`} position={[x, 0.045, z]} rotation={[0, rotationY, 0]}>
                    <planeGeometry args={[length, 0.09]} />
                    <meshStandardMaterial color="#EFE7DA" roughness={0.7} side={THREE.FrontSide} />
                  </mesh>
                );
              })}
            </group>
          );
        })}
    </group>
  );
}
