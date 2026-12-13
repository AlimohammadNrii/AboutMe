import { useMemo } from 'react';
import * as THREE from 'three';
import type { Placement } from '../../lib/types';
import { PRODUCT_BY_ID } from '../../data/catalog';
import { parseList } from '../../lib/format';

type BoxProps = {
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
};

const Box = ({ size, position = [0, 0, 0], rotation, color, roughness = 0.7, metalness = 0, emissive, emissiveIntensity = 0, opacity }: BoxProps) => (
  <mesh position={position} rotation={rotation} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissiveIntensity}
      transparent={opacity !== undefined && opacity < 1}
      opacity={opacity ?? 1}
    />
  </mesh>
);

const Cyl = ({
  radiusTop,
  radiusBottom = radiusTop,
  height,
  position = [0, 0, 0],
  color,
  roughness = 0.7,
  metalness = 0,
  emissive,
  emissiveIntensity = 0,
  opacity,
  segments = 24,
}: {
  radiusTop: number;
  radiusBottom?: number;
  height: number;
  position?: [number, number, number];
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  segments?: number;
}) => (
  <mesh position={position} castShadow receiveShadow>
    <cylinderGeometry args={[radiusTop, radiusBottom, height, segments]} />
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissiveIntensity}
      transparent={opacity !== undefined && opacity < 1}
      opacity={opacity ?? 1}
    />
  </mesh>
);

const Sphere = ({
  radius,
  position,
  color,
  emissive,
  emissiveIntensity = 0,
  roughness = 0.8,
}: {
  radius: number;
  position: [number, number, number];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
}) => (
  <mesh position={position} castShadow>
    <sphereGeometry args={[radius, 20, 16]} />
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissiveIntensity}
    />
  </mesh>
);

const WOOD = '#8B6B4C';
const DARK_WOOD = '#5A4230';
const METAL = '#8E8B84';

export function Furniture3D({ placement, selected }: { placement: Placement; selected?: boolean }) {
  const product = PRODUCT_BY_ID[placement.productId];
  const w = placement.width;
  const h = placement.height;
  const d = placement.depth;
  const palette = useMemo(() => parseList<string>(product?.colors), [product?.colors]);
  const base = placement.color ?? palette[0] ?? '#D9CBB6';
  const second = palette[1] ?? '#B9A88F';
  const kind = placement.kind;
  const mountHeight = Number(placement.config?.mountHeight ?? 0);

  const fabric = useMemo(() => {
    if (/leather/i.test(product?.material ?? '')) return '#8A5A3B';
    if (/boucl|linen|wool|fabric/i.test(product?.material ?? '')) return base;
    return base;
  }, [product?.material, base]);

  const body = (() => {
    switch (kind) {
      case 'sofa':
      case 'sectional': {
        const seatH = h * 0.42;
        const backH = h * 0.58;
        const armW = Math.min(0.18, w * 0.1);
        return (
          <>
            <Box size={[w, seatH * 0.55, d]} position={[0, seatH * 0.28, 0]} color={fabric} roughness={0.9} />
            <Box size={[w - armW * 2, seatH * 0.45, d - 0.12]} position={[0, seatH * 0.75, 0.03]} color={fabric} roughness={0.95} />
            <Box size={[w - armW * 2, backH, 0.18]} position={[0, seatH + backH / 2 - 0.05, -d / 2 + 0.09]} color={fabric} roughness={0.95} />
            <Box size={[armW, seatH * 1.5, d]} position={[-w / 2 + armW / 2, seatH * 0.75, 0]} color={fabric} roughness={0.9} />
            <Box size={[armW, seatH * 1.5, d]} position={[w / 2 - armW / 2, seatH * 0.75, 0]} color={fabric} roughness={0.9} />
            <Box size={[0.04, 0.1, 0.04]} position={[-w / 2 + 0.1, 0.05, -d / 2 + 0.1]} color={DARK_WOOD} />
            <Box size={[0.04, 0.1, 0.04]} position={[w / 2 - 0.1, 0.05, -d / 2 + 0.1]} color={DARK_WOOD} />
            <Box size={[0.04, 0.1, 0.04]} position={[-w / 2 + 0.1, 0.05, d / 2 - 0.1]} color={DARK_WOOD} />
            <Box size={[0.04, 0.1, 0.04]} position={[w / 2 - 0.1, 0.05, d / 2 - 0.1]} color={DARK_WOOD} />
            <Box size={[0.32, 0.32, 0.1]} position={[-w / 4, seatH + backH * 0.35, -d / 2 + 0.2]} rotation={[0.1, 0.2, 0]} color={second} roughness={0.95} />
            <Box size={[0.32, 0.32, 0.1]} position={[w / 4, seatH + backH * 0.35, -d / 2 + 0.2]} rotation={[0.1, -0.15, 0]} color={second} roughness={0.95} />
          </>
        );
      }
      case 'armchair':
        return (
          <>
            <Box size={[w, h * 0.22, d]} position={[0, h * 0.3, 0]} color={fabric} roughness={0.9} />
            <Box size={[w - 0.1, h * 0.62, 0.14]} position={[0, h * 0.6, -d / 2 + 0.07]} color={fabric} roughness={0.95} />
            <Box size={[0.1, h * 0.3, d]} position={[-w / 2 + 0.05, h * 0.48, 0]} color={fabric} roughness={0.9} />
            <Box size={[0.1, h * 0.3, d]} position={[w / 2 - 0.05, h * 0.48, 0]} color={fabric} roughness={0.9} />
            <Box size={[0.04, 0.2, 0.04]} position={[-w / 2 + 0.08, 0.1, -d / 2 + 0.08]} color={WOOD} />
            <Box size={[0.04, 0.2, 0.04]} position={[w / 2 - 0.08, 0.1, -d / 2 + 0.08]} color={WOOD} />
            <Box size={[0.04, 0.2, 0.04]} position={[-w / 2 + 0.08, 0.1, d / 2 - 0.08]} color={WOOD} />
            <Box size={[0.04, 0.2, 0.04]} position={[w / 2 - 0.08, 0.1, d / 2 - 0.08]} color={WOOD} />
          </>
        );
      case 'coffee-table':
      case 'side-table':
        return (
          <>
            <Cyl radiusTop={Math.min(w, d) / 2} height={0.04} position={[0, h, 0]} color={base} roughness={0.35} segments={32} />
            <Cyl radiusTop={Math.min(w, d) / 2 - 0.05} height={h * 0.9} position={[0, h / 2, 0]} color={second} roughness={0.6} segments={32} />
          </>
        );
      case 'dining-table':
        return (
          <>
            <Box size={[w, 0.05, d]} position={[0, h, 0]} color={WOOD} roughness={0.55} />
            <Box size={[0.06, h, 0.06]} position={[-w / 2 + 0.12, h / 2, -d / 2 + 0.12]} color={DARK_WOOD} />
            <Box size={[0.06, h, 0.06]} position={[w / 2 - 0.12, h / 2, -d / 2 + 0.12]} color={DARK_WOOD} />
            <Box size={[0.06, h, 0.06]} position={[-w / 2 + 0.12, h / 2, d / 2 - 0.12]} color={DARK_WOOD} />
            <Box size={[0.06, h, 0.06]} position={[w / 2 - 0.12, h / 2, d / 2 - 0.12]} color={DARK_WOOD} />
          </>
        );
      case 'round-table':
        return (
          <>
            <Cyl radiusTop={w / 2} height={0.05} position={[0, h, 0]} color={base} roughness={0.4} segments={40} />
            <Cyl radiusTop={0.06} height={h} position={[0, h / 2, 0]} color={DARK_WOOD} />
            <Cyl radiusTop={0.26} height={0.03} position={[0, 0.02, 0]} color={DARK_WOOD} />
          </>
        );
      case 'chair':
        return (
          <>
            <Box size={[w, 0.05, d]} position={[0, h * 0.48, 0]} color={fabric} roughness={0.85} />
            <Box size={[w, h * 0.5, 0.05]} position={[0, h * 0.74, -d / 2 + 0.03]} color={fabric} roughness={0.9} />
            <Box size={[0.04, h * 0.48, 0.04]} position={[-w / 2 + 0.05, h * 0.24, -d / 2 + 0.05]} color={WOOD} />
            <Box size={[0.04, h * 0.48, 0.04]} position={[w / 2 - 0.05, h * 0.24, -d / 2 + 0.05]} color={WOOD} />
            <Box size={[0.04, h * 0.48, 0.04]} position={[-w / 2 + 0.05, h * 0.24, d / 2 - 0.05]} color={WOOD} />
            <Box size={[0.04, h * 0.48, 0.04]} position={[w / 2 - 0.05, h * 0.24, d / 2 - 0.05]} color={WOOD} />
          </>
        );
      case 'stool':
        return (
          <>
            <Cyl radiusTop={w / 2} height={0.06} position={[0, h, 0]} color={base} roughness={0.6} />
            <Cyl radiusTop={0.03} height={h} position={[0, h / 2, 0]} color={METAL} metalness={0.7} roughness={0.35} />
            <Cyl radiusTop={0.2} height={0.02} position={[0, 0.01, 0]} color={METAL} metalness={0.7} roughness={0.35} />
          </>
        );
      case 'bed':
        return (
          <>
            <Box size={[w, h * 0.4, d]} position={[0, h * 0.25, 0]} color={DARK_WOOD} roughness={0.6} />
            <Box size={[w - 0.06, 0.2, d - 0.12]} position={[0, h * 0.5, 0.02]} color="#EFEBE4" roughness={0.95} />
            <Box size={[w, h * 0.95, 0.12]} position={[0, h * 0.55, -d / 2 + 0.06]} color={fabric} roughness={0.95} />
            <Box size={[w - 0.12, h * 0.32, d * 0.55]} position={[0, h * 0.58, d * 0.16]} color={second} roughness={0.98} />
            <Box size={[w * 0.36, 0.12, 0.34]} position={[-w * 0.22, h * 0.63, -d / 2 + 0.3]} color="#FBF8F2" roughness={1} />
            <Box size={[w * 0.36, 0.12, 0.34]} position={[w * 0.22, h * 0.63, -d / 2 + 0.3]} color="#FBF8F2" roughness={1} />
          </>
        );
      case 'nightstand':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={0.55} />
            <Box size={[w * 0.7, 0.02, 0.02]} position={[0, h * 0.55, d / 2]} color={METAL} metalness={0.8} roughness={0.3} />
            <Box size={[0.04, 0.1, 0.04]} position={[-w / 2 + 0.06, 0.05, -d / 2 + 0.06]} color={DARK_WOOD} />
            <Box size={[0.04, 0.1, 0.04]} position={[w / 2 - 0.06, 0.05, -d / 2 + 0.06]} color={DARK_WOOD} />
          </>
        );
      case 'wardrobe':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={0.45} />
            <Box size={[0.008, h - 0.1, 0.01]} position={[0, h / 2, d / 2]} color="#26221E" />
            <Box size={[0.02, 0.4, 0.02]} position={[-0.05, h * 0.55, d / 2 + 0.01]} color={METAL} metalness={0.8} />
            <Box size={[0.02, 0.4, 0.02]} position={[0.05, h * 0.55, d / 2 + 0.01]} color={METAL} metalness={0.8} />
            <Box size={[w - 0.08, 0.012, d - 0.08]} position={[0, h - 0.02, 0]} color="#F6EFE2" emissive="#F6EFE2" emissiveIntensity={0.4} />
          </>
        );
      case 'dresser':
      case 'sideboard':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={0.5} />
            {[0.25, 0.5, 0.75].map((ratio) => (
              <Box key={ratio} size={[w * 0.88, 0.012, 0.012]} position={[0, h * ratio, d / 2]} color={DARK_WOOD} />
            ))}
            <Box size={[0.04, 0.12, 0.04]} position={[-w / 2 + 0.08, 0.06, -d / 2 + 0.08]} color={DARK_WOOD} />
            <Box size={[0.04, 0.12, 0.04]} position={[w / 2 - 0.08, 0.06, -d / 2 + 0.08]} color={DARK_WOOD} />
          </>
        );
      case 'tv':
        return (
          <>
            <Box size={[w, h, 0.04]} position={[0, h / 2, 0]} color="#15130F" roughness={0.25} metalness={0.2} />
            <Box size={[w - 0.04, h - 0.04, 0.005]} position={[0, h / 2, 0.025]} color="#0B0F14" roughness={0.1} metalness={0.4} emissive="#0E1A22" emissiveIntensity={0.25} />
          </>
        );
      case 'tv-console':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={0.5} />
            {[-0.25, 0, 0.25].map((ratio) => (
              <Box key={ratio} size={[0.008, h * 0.8, 0.01]} position={[w * ratio, h / 2, d / 2]} color={DARK_WOOD} />
            ))}
            <Box size={[0.04, 0.1, 0.04]} position={[-w / 2 + 0.08, 0.05, -d / 2 + 0.06]} color={DARK_WOOD} />
            <Box size={[0.04, 0.1, 0.04]} position={[w / 2 - 0.08, 0.05, -d / 2 + 0.06]} color={DARK_WOOD} />
          </>
        );
      case 'desk':
        return (
          <>
            <Box size={[w, 0.05, d]} position={[0, h, 0]} color={WOOD} roughness={0.5} />
            <Box size={[0.05, h, d]} position={[-w / 2 + 0.06, h / 2, 0]} color={DARK_WOOD} />
            <Box size={[0.05, h, d]} position={[w / 2 - 0.06, h / 2, 0]} color={DARK_WOOD} />
            <Box size={[0.3, 0.4, d * 0.7]} position={[w / 2 - 0.25, h * 0.62, 0]} color={base} roughness={0.5} />
          </>
        );
      case 'office-chair':
        return (
          <>
            <Box size={[w, 0.07, d]} position={[0, h * 0.45, 0]} color={base} roughness={0.8} />
            <Box size={[w, h * 0.5, 0.06]} position={[0, h * 0.72, -d / 2 + 0.05]} color={base} roughness={0.8} />
            <Cyl radiusTop={0.04} height={h * 0.4} position={[0, h * 0.22, 0]} color={METAL} metalness={0.8} roughness={0.3} />
            <Cyl radiusTop={0.3} height={0.03} position={[0, 0.02, 0]} color={METAL} metalness={0.8} roughness={0.3} />
          </>
        );
      case 'bookshelf':
      case 'cabinet':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={0.55} />
            {[0.25, 0.5, 0.75].map((ratio) => (
              <Box key={ratio} size={[w - 0.06, 0.02, d * 0.9]} position={[0, h * ratio, 0]} color={DARK_WOOD} />
            ))}
            {kind === 'cabinet' && (
              <Box size={[0.012, h * 0.86, 0.012]} position={[0, h / 2, d / 2]} color={DARK_WOOD} />
            )}
          </>
        );
      case 'filing':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={0.5} />
            {[0.3, 0.55, 0.8].map((ratio) => (
              <Box key={ratio} size={[w * 0.6, 0.015, 0.015]} position={[0, h * ratio, d / 2]} color={METAL} metalness={0.7} />
            ))}
          </>
        );
      case 'rug':
        return <Box size={[w, 0.012, d]} position={[0, 0.006, 0]} color={base} roughness={1} />;
      case 'plant':
      case 'tree': {
        const foliage = product?.colors?.[0] ?? '#4F5D42';
        const trunk = h * 0.45;
        return (
          <>
            <Cyl radiusTop={w * 0.28} radiusBottom={w * 0.34} height={h * 0.22} position={[0, h * 0.11, 0]} color="#B9A88F" roughness={0.9} />
            <Cyl radiusTop={0.025} height={trunk} position={[0, h * 0.2 + trunk / 2, 0]} color="#6B4A34" roughness={0.9} />
            <Sphere radius={w * 0.34} position={[0, h * 0.68, 0]} color={foliage} roughness={0.95} />
            <Sphere radius={w * 0.24} position={[w * 0.22, h * 0.8, 0.1]} color={foliage} roughness={0.95} />
            <Sphere radius={w * 0.2} position={[-w * 0.2, h * 0.62, -0.1]} color={foliage} roughness={0.95} />
          </>
        );
      }
      case 'pendant':
      case 'chandelier':
        return (
          <>
            <Cyl radiusTop={0.006} height={Math.max(0.2, mountHeight || h)} position={[0, -(mountHeight || h) / 2 + h / 2, 0]} color="#3A352E" />
            <Sphere radius={w / 2} position={[0, 0, 0]} color="#FBF3E2" emissive="#FFD9A0" emissiveIntensity={1.2} roughness={0.3} />
            {kind === 'chandelier' && (
              <>
                <Sphere radius={w * 0.18} position={[-w * 0.42, -0.12, 0]} color="#FBF3E2" emissive="#FFD9A0" emissiveIntensity={1} />
                <Sphere radius={w * 0.18} position={[w * 0.42, -0.12, 0]} color="#FBF3E2" emissive="#FFD9A0" emissiveIntensity={1} />
                <Box size={[w, 0.012, 0.012]} position={[0, -0.06, 0]} color={METAL} metalness={0.8} />
              </>
            )}
          </>
        );
      case 'ceiling-light':
        return (
          <>
            <Cyl radiusTop={w / 2} height={0.05} position={[0, 0, 0]} color="#EFEBE4" emissive="#FFE9C7" emissiveIntensity={1} />
            <Cyl radiusTop={0.01} height={0.2} position={[0, 0.1, 0]} color={METAL} metalness={0.7} />
          </>
        );
      case 'floor-lamp':
        return (
          <>
            <Cyl radiusTop={0.14} height={0.02} position={[0, 0.01, 0]} color={METAL} metalness={0.7} />
            <Cyl radiusTop={0.012} height={h * 0.85} position={[0, h * 0.43, 0]} color={METAL} metalness={0.7} />
            <Cyl radiusTop={0.1} radiusBottom={0.18} height={h * 0.22} position={[0, h * 0.9, 0]} color="#FBF3E2" emissive="#FFD9A0" emissiveIntensity={0.9} />
          </>
        );
      case 'table-lamp':
        return (
          <>
            <Cyl radiusTop={0.08} height={0.02} position={[0, 0.01, 0]} color={METAL} metalness={0.6} />
            <Cyl radiusTop={0.02} height={h * 0.5} position={[0, h * 0.25, 0]} color={METAL} metalness={0.6} />
            <Cyl radiusTop={0.1} radiusBottom={0.15} height={h * 0.4} position={[0, h * 0.75, 0]} color="#FBF3E2" emissive="#FFD9A0" emissiveIntensity={0.9} />
          </>
        );
      case 'sconce':
        return <Box size={[w, h, 0.06]} position={[0, 0, 0]} color="#FBF3E2" emissive="#FFD9A0" emissiveIntensity={1.1} />;
      case 'led-strip':
        return <Box size={[w, 0.02, 0.02]} position={[0, 0, 0]} color="#FFF6E4" emissive="#FFE3B0" emissiveIntensity={1.4} />;
      case 'mirror':
        return (
          <>
            <Box size={[w, h, 0.03]} position={[0, h / 2, 0]} color="#C8C6C0" metalness={0.95} roughness={0.06} />
            <Box size={[w + 0.04, h + 0.04, 0.02]} position={[0, h / 2, -0.02]} color={base} roughness={0.4} />
          </>
        );
      case 'artwork':
        return (
          <>
            <Box size={[w, h, 0.03]} position={[0, h / 2, 0]} color="#E7DCCB" roughness={0.9} />
            <Box size={[w * 0.7, h * 0.5, 0.005]} position={[-w * 0.05, h * 0.55, 0.02]} color={base} roughness={0.9} />
            <Box size={[w * 0.4, h * 0.25, 0.005]} position={[w * 0.15, h * 0.35, 0.02]} color={second} roughness={0.9} />
            <Box size={[w + 0.03, h + 0.03, 0.015]} position={[0, h / 2, -0.015]} color="#3A352E" roughness={0.5} />
          </>
        );
      case 'bathtub':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={0.25} />
            <Box size={[w - 0.12, h * 0.6, d - 0.12]} position={[0, h * 0.62, 0]} color="#DDE3E0" roughness={0.15} metalness={0.1} />
            <Box size={[w - 0.14, 0.01, d - 0.14]} position={[0, h * 0.55, 0]} color="#9FBFC4" roughness={0.05} metalness={0.2} />
          </>
        );
      case 'shower':
        return (
          <>
            <Box size={[w, 0.06, d]} position={[0, 0.03, 0]} color="#D6CCBC" roughness={0.5} />
            <Box size={[w, h, 0.02]} position={[0, h / 2, d / 2 - 0.01]} color="#DDE3E0" opacity={0.28} roughness={0.05} metalness={0.1} />
            <Box size={[0.02, h, d]} position={[-w / 2 + 0.01, h / 2, 0]} color="#DDE3E0" opacity={0.28} roughness={0.05} metalness={0.1} />
            <Cyl radiusTop={0.09} height={0.02} position={[0, h - 0.1, 0]} color={METAL} metalness={0.8} />
          </>
        );
      case 'toilet':
        return (
          <>
            <Box size={[w * 0.7, h * 0.45, d * 0.8]} position={[0, h * 0.22, 0.02]} color="#F5F1E9" roughness={0.2} />
            <Box size={[w * 0.8, h * 0.5, d * 0.25]} position={[0, h * 0.5, -d * 0.3]} color="#F5F1E9" roughness={0.2} />
            <Cyl radiusTop={w * 0.34} height={0.05} position={[0, h * 0.45, 0.02]} color="#EFEBE4" roughness={0.2} />
          </>
        );
      case 'washbasin':
      case 'sink':
        return (
          <>
            <Cyl radiusTop={w / 2} height={h} position={[0, h / 2, 0]} color={base} roughness={0.2} />
            <Cyl radiusTop={w / 2 - 0.03} height={0.02} position={[0, h - 0.01, 0]} color="#DDE3E0" roughness={0.1} metalness={0.3} />
          </>
        );
      case 'faucet':
        return (
          <>
            <Cyl radiusTop={0.015} height={h * 0.8} position={[0, h * 0.4, 0]} color={base} metalness={0.9} roughness={0.2} />
            <Box size={[0.03, 0.03, 0.18]} position={[0, h * 0.8, 0.08]} color={base} metalness={0.9} roughness={0.2} />
          </>
        );
      case 'vanity':
        return (
          <>
            <Box size={[w, h * 0.8, d]} position={[0, h * 0.4, 0]} color={base} roughness={0.5} />
            <Box size={[w + 0.02, 0.04, d + 0.02]} position={[0, h * 0.82, 0]} color="#EFEBE4" roughness={0.25} />
            <Cyl radiusTop={w * 0.22} height={0.1} position={[0, h * 0.9, 0]} color="#F5F1E9" roughness={0.2} />
            <Box size={[0.02, 0.12, 0.02]} position={[0, h * 0.6, d / 2]} color={METAL} metalness={0.8} />
          </>
        );
      case 'kitchen-island':
      case 'countertop':
        return (
          <>
            <Box size={[w, h - 0.05, d]} position={[0, (h - 0.05) / 2, 0]} color={base} roughness={0.5} />
            <Box size={[w + 0.02, 0.05, d + 0.02]} position={[0, h - 0.02, 0]} color="#EFEBE4" roughness={0.25} />
            <Box size={[w * 0.8, 0.01, 0.01]} position={[0, h * 0.5, d / 2]} color={DARK_WOOD} />
          </>
        );
      case 'fridge':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#C8C6C0" metalness={0.55} roughness={0.3} />
            <Box size={[0.012, h * 0.9, 0.012]} position={[0, h / 2, d / 2]} color="#2A2724" />
            <Box size={[0.02, 0.5, 0.02]} position={[-0.05, h * 0.6, d / 2 + 0.01]} color="#2A2724" />
            <Box size={[0.02, 0.5, 0.02]} position={[0.05, h * 0.6, d / 2 + 0.01]} color="#2A2724" />
          </>
        );
      case 'washer':
      case 'dryer':
      case 'dishwasher':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#EFEBE4" roughness={0.35} metalness={0.2} />
            <Cyl radiusTop={w * 0.3} height={0.02} position={[0, h * 0.45, d / 2]} color="#2A2724" roughness={0.1} metalness={0.4} />
            <Cyl radiusTop={w * 0.2} height={0.022} position={[0, h * 0.45, d / 2 + 0.005]} color="#7FA0A6" roughness={0.05} metalness={0.5} />
          </>
        );
      case 'oven':
      case 'microwave':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#2A2724" roughness={0.4} metalness={0.3} />
            <Box size={[w * 0.8, h * 0.5, 0.01]} position={[0, h * 0.5, d / 2 + 0.005]} color="#0B0F14" roughness={0.1} metalness={0.5} />
            <Box size={[w * 0.7, 0.02, 0.02]} position={[0, h * 0.85, d / 2 + 0.02]} color="#C8C6C0" metalness={0.8} />
          </>
        );
      case 'soundbar':
      case 'speaker':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#2A2724" roughness={0.5} />
            <Box size={[w * 0.9, h * 0.6, 0.005]} position={[0, h * 0.55, d / 2]} color="#4A4640" roughness={0.9} />
          </>
        );
      case 'projector':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#EFEBE4" roughness={0.35} />
            <Cyl radiusTop={0.04} height={0.02} position={[0, h / 2, d / 2]} color="#0B0F14" />
          </>
        );
      case 'clock':
        return (
          <>
            <Cyl radiusTop={w / 2} height={0.04} position={[0, h / 2, 0]} color={base} roughness={0.4} />
            <Box size={[0.01, h * 0.35, 0.005]} position={[0, h * 0.55, 0.03]} color="#26221E" />
            <Box size={[w * 0.28, 0.01, 0.005]} position={[w * 0.1, h * 0.5, 0.03]} color="#26221E" />
          </>
        );
      case 'cushion':
        return <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={1} />;
      case 'vase':
        return (
          <>
            <Cyl radiusTop={w * 0.28} radiusBottom={w * 0.4} height={h} position={[0, h / 2, 0]} color={base} roughness={0.35} />
            <Cyl radiusTop={w * 0.3} height={0.02} position={[0, h - 0.01, 0]} color={second} roughness={0.35} />
          </>
        );
      case 'curtain':
      case 'blind':
        return (
          <>
            <Box size={[w, h, 0.04]} position={[0, h / 2, 0]} color={base} roughness={1} opacity={0.9} />
            {[0.25, 0.5, 0.75].map((ratio) => (
              <Box key={ratio} size={[0.012, h, 0.05]} position={[w * (ratio - 0.5), h / 2, 0]} color={second} roughness={1} opacity={0.5} />
            ))}
          </>
        );
      case 'divider':
        return (
          <>
            {Array.from({ length: Math.max(4, Math.round(w / 0.12)) }).map((_, index) => {
              const x = -w / 2 + (index * w) / Math.max(4, Math.round(w / 0.12) - 1);
              return <Box key={index} size={[0.04, h, d]} position={[x, h / 2, 0]} color={base} roughness={0.6} />;
            })}
          </>
        );
      case 'umbrella':
        return (
          <>
            <Cyl radiusTop={0.02} height={h * 0.85} position={[0, h * 0.42, 0]} color={WOOD} />
            <Cyl radiusTop={0.02} radiusBottom={w / 2} height={h * 0.2} position={[0, h * 0.9, 0]} color={base} roughness={0.9} segments={16} />
          </>
        );
      case 'pool':
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#D6CCBC" roughness={0.5} />
            <Box size={[w - 0.2, 0.02, d - 0.2]} position={[0, h - 0.01, 0]} color="#9FBFC4" roughness={0.05} metalness={0.25} opacity={0.85} />
          </>
        );
      case 'deck':
      case 'pathway':
        return <Box size={[w, 0.04, d]} position={[0, 0.02, 0]} color={base} roughness={0.7} />;
      case 'decor':
        return <Cyl radiusTop={w * 0.35} radiusBottom={w * 0.45} height={h} position={[0, h / 2, 0]} color={base} roughness={0.5} />;
      case 'bench':
      case 'ottoman':
        return (
          <>
            <Box size={[w, h * 0.7, d]} position={[0, h * 0.45, 0]} color={fabric} roughness={0.95} />
            <Box size={[0.04, h * 0.3, 0.04]} position={[-w / 2 + 0.08, h * 0.15, -d / 2 + 0.08]} color={WOOD} />
            <Box size={[0.04, h * 0.3, 0.04]} position={[w / 2 - 0.08, h * 0.15, -d / 2 + 0.08]} color={WOOD} />
            <Box size={[0.04, h * 0.3, 0.04]} position={[-w / 2 + 0.08, h * 0.15, d / 2 - 0.08]} color={WOOD} />
            <Box size={[0.04, h * 0.3, 0.04]} position={[w / 2 - 0.08, h * 0.15, d / 2 - 0.08]} color={WOOD} />
          </>
        );
      case 'vanity-desk':
      case 'console':
        return (
          <>
            <Box size={[w, 0.04, d]} position={[0, h, 0]} color={WOOD} roughness={0.55} />
            <Box size={[0.04, h, 0.04]} position={[-w / 2 + 0.06, h / 2, -d / 2 + 0.06]} color={DARK_WOOD} />
            <Box size={[0.04, h, 0.04]} position={[w / 2 - 0.06, h / 2, -d / 2 + 0.06]} color={DARK_WOOD} />
            <Box size={[0.04, h, 0.04]} position={[-w / 2 + 0.06, h / 2, d / 2 - 0.06]} color={DARK_WOOD} />
            <Box size={[0.04, h, 0.04]} position={[w / 2 - 0.06, h / 2, d / 2 - 0.06]} color={DARK_WOOD} />
          </>
        );
      default:
        return (
          <>
            <Box size={[w, h, d]} position={[0, h / 2, 0]} color={base} roughness={0.7} />
            <Box size={[w + 0.01, 0.02, d + 0.01]} position={[0, h - 0.01, 0]} color={second} roughness={0.6} />
          </>
        );
    }
  })();

  return (
    <group position={[placement.x, placement.y, placement.z]} rotation={[0, -placement.rotation, 0]}>
      {body}
      {selected && (
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + 0.06, h + 0.06, d + 0.06]} />
          <meshBasicMaterial color="#A17F45" wireframe transparent opacity={0.9} />
        </mesh>
      )}
    </group>
  );
}
