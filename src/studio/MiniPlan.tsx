import type { Placement, Room } from '../lib/types';
import { PRODUCT_BY_ID } from '../data/catalog';
import { MATERIAL_BY_ID } from '../data/materials';
import { roomBounds } from './placement';
import { parseList } from '../lib/format';

/** Read-only plan drawing used in reports, shared projects and cards. */
export function MiniPlan({
  room,
  placements,
  className,
  showDims = true,
}: {
  room: Room;
  placements: Placement[];
  className?: string;
  showDims?: boolean;
}) {
  const bounds = roomBounds(room);
  const pad = 0.6;
  const viewBox = `${bounds.minX - pad} ${bounds.minZ - pad} ${bounds.width + pad * 2} ${bounds.depth + pad * 2}`;
  const material = MATERIAL_BY_ID[room.floorMaterial];

  return (
    <svg viewBox={viewBox} className={className} preserveAspectRatio="xMidYMid meet">
      <polygon
        points={room.points.map(([x, z]) => `${x},${z}`).join(' ')}
        fill={material?.color ?? '#D9CBB6'}
        fillOpacity={0.35}
        stroke="#26221E"
        strokeWidth={room.wallThickness}
        strokeLinejoin="miter"
      />
      <polygon
        points={room.points.map(([x, z]) => `${x},${z}`).join(' ')}
        fill="transparent"
        stroke="#F7F3EC"
        strokeWidth={room.wallThickness * 0.5}
      />
      {placements.map((placement) => {
        const product = PRODUCT_BY_ID[placement.productId];
        return (
          <g
            key={placement.id}
            transform={`translate(${placement.x} ${placement.z}) rotate(${(placement.rotation * 180) / Math.PI})`}
          >
            <rect
              x={-placement.width / 2}
              y={-placement.depth / 2}
              width={placement.width}
              height={placement.depth}
              fill={placement.color ?? parseList<string>(product?.colors)[0] ?? '#B18A5C'}
              fillOpacity={0.65}
              stroke="#26221E"
              strokeOpacity={0.35}
              strokeWidth={0.012}
            />
          </g>
        );
      })}
      {showDims && (
        <>
          <line
            x1={0}
            y1={-0.3}
            x2={bounds.width}
            y2={-0.3}
            stroke="#A17F45"
            strokeWidth={0.012}
            strokeDasharray="0.06 0.05"
          />
          <text x={bounds.width / 2} y={-0.4} textAnchor="middle" fontSize={0.18} fill="#6A4A34">
            {bounds.width.toFixed(2)} m
          </text>
          <line
            x1={bounds.width + 0.3}
            y1={0}
            x2={bounds.width + 0.3}
            y2={bounds.depth}
            stroke="#A17F45"
            strokeWidth={0.012}
            strokeDasharray="0.06 0.05"
          />
          <text
            x={bounds.width + 0.42}
            y={bounds.depth / 2}
            textAnchor="middle"
            fontSize={0.18}
            fill="#6A4A34"
            transform={`rotate(90 ${bounds.width + 0.42} ${bounds.depth / 2})`}
          >
            {bounds.depth.toFixed(2)} m
          </text>
        </>
      )}
    </svg>
  );
}
