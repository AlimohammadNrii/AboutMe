import { useId } from 'react';
import { cx } from '../ui/primitives';

/* ──────────────────────────────────────────────────────────────
   Product line-art. Every product renders a designed silhouette
   from its procedural kind — never a broken image.
   ────────────────────────────────────────────────────────────── */

const stroke = 'currentColor';

function Silhouette({ kind }: { kind: string }) {
  const p = { fill: 'none', stroke, strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'sofa':
      return (
        <g {...p}>
          <path d="M42 92h116v18H42z" />
          <path d="M48 92V74a8 8 0 0 1 8-8h88a8 8 0 0 1 8 8v18" />
          <path d="M48 66V56a6 6 0 0 1 6-6h92a6 6 0 0 1 6 6v10" />
          <path d="M58 110v10M142 110v10" />
          <path d="M96 66v26" />
        </g>
      );
    case 'sectional':
      return (
        <g {...p}>
          <path d="M30 84h96v26H30zM126 84h44v60h-44z" />
          <path d="M36 84V66h84v18M132 84V66h32v18" />
          <path d="M30 110h140" />
        </g>
      );
    case 'armchair':
      return (
        <g {...p}>
          <path d="M68 96h64v18H68z" />
          <path d="M74 96V70a6 6 0 0 1 6-6h40a6 6 0 0 1 6 6v26" />
          <path d="M60 78v36M140 78v36" />
          <path d="M76 114v10M124 114v10" />
        </g>
      );
    case 'coffee-table':
    case 'side-table':
      return (
        <g {...p}>
          <ellipse cx="100" cy="82" rx="62" ry="16" />
          <path d="M38 82v6a62 16 0 0 0 124 0v-6" />
          <path d="M58 96v22M142 96v22" />
        </g>
      );
    case 'round-table':
      return (
        <g {...p}>
          <ellipse cx="100" cy="70" rx="58" ry="16" />
          <path d="M100 86v34M74 120h52" />
        </g>
      );
    case 'dining-table':
      return (
        <g {...p}>
          <path d="M32 74h136v10H32z" />
          <path d="M50 84v36M150 84v36" />
          <path d="M44 120h16M140 120h16" />
        </g>
      );
    case 'chair':
      return (
        <g {...p}>
          <path d="M84 96h34v10H84z" />
          <path d="M88 96V52h26v44" />
          <path d="M84 106v16M118 106v16" />
        </g>
      );
    case 'stool':
      return (
        <g {...p}>
          <ellipse cx="100" cy="72" rx="26" ry="8" />
          <path d="M78 78l-10 42M122 78l10 42M100 80v40" />
        </g>
      );
    case 'bed':
      return (
        <g {...p}>
          <path d="M44 62h14v64H44z" />
          <path d="M58 92h104v26H58z" />
          <path d="M58 92V80h104v12" />
          <path d="M70 80V70h30v10" />
          <path d="M162 104v22" />
        </g>
      );
    case 'nightstand':
      return (
        <g {...p}>
          <path d="M66 62h68v50H66z" />
          <path d="M66 88h68" />
          <path d="M96 74h8M96 100h8" />
          <path d="M74 112v8M126 112v8" />
        </g>
      );
    case 'wardrobe':
    case 'closet':
      return (
        <g {...p}>
          <path d="M56 34h88v94H56z" />
          <path d="M100 34v94" />
          <path d="M94 78h3M103 78h3" />
        </g>
      );
    case 'dresser':
    case 'sideboard':
      return (
        <g {...p}>
          <path d="M40 70h120v40H40z" />
          <path d="M80 70v40M120 70v40" />
          <path d="M58 90h6M96 90h6M136 90h6" />
          <path d="M50 110v10M150 110v10" />
        </g>
      );
    case 'tv':
      return (
        <g {...p}>
          <path d="M40 52h120v66H40z" />
          <path d="M88 118h24M100 118v10M70 128h60" />
          <path d="M48 60h104v50H48z" opacity="0.35" />
        </g>
      );
    case 'tv-console':
      return (
        <g {...p}>
          <path d="M30 78h140v32H30z" />
          <path d="M72 78v32M128 78v32" />
          <path d="M44 110v10M156 110v10" />
          <path d="M60 52h80v26H60z" opacity="0.5" />
        </g>
      );
    case 'bookshelf':
      return (
        <g {...p}>
          <path d="M56 30h88v100H56z" />
          <path d="M56 58h88M56 86h88M56 114h88" />
          <path d="M66 38v12M74 40v10M86 36v14M108 40v10" />
        </g>
      );
    case 'desk':
      return (
        <g {...p}>
          <path d="M34 74h132v10H34z" />
          <path d="M46 84v40M154 84v40" />
          <path d="M120 84v30h34" />
          <path d="M70 56h36v18H70z" opacity="0.5" />
        </g>
      );
    case 'office-chair':
      return (
        <g {...p}>
          <path d="M78 42h44v44H78z" />
          <path d="M70 90h60v10H70z" />
          <path d="M100 100v16M84 126l16-10 16 10" />
        </g>
      );
    case 'chandelier':
    case 'pendant':
      return (
        <g {...p}>
          <path d="M100 20v34" />
          <circle cx="100" cy="74" r="20" />
          <path d="M72 60l-10 26M128 60l10 26" opacity="0.5" />
          <path d="M100 94v6" opacity="0.4" />
        </g>
      );
    case 'ceiling-light':
      return (
        <g {...p}>
          <path d="M60 64h80v10H60z" />
          <path d="M66 74a34 10 0 0 0 68 0" />
          <path d="M100 30v34" />
        </g>
      );
    case 'sconce':
      return (
        <g {...p}>
          <path d="M100 30v26" />
          <path d="M84 56h32l-6 34H90z" />
          <path d="M92 96h16" opacity="0.4" />
        </g>
      );
    case 'floor-lamp':
      return (
        <g {...p}>
          <path d="M100 44c-22 0-34 18-34 40h40" />
          <path d="M106 84v36M88 126h36" />
          <path d="M84 60a22 22 0 0 1 32 8" opacity="0.5" />
        </g>
      );
    case 'table-lamp':
      return (
        <g {...p}>
          <path d="M78 66h44l-8 30H86z" />
          <path d="M100 96v20M84 122h32" />
        </g>
      );
    case 'led-strip':
      return (
        <g {...p}>
          <path d="M30 70h140" />
          <path d="M40 80l6 12M70 80l6 12M100 80l6 12M130 80l6 12M160 80l6 12" opacity="0.45" />
        </g>
      );
    case 'rug':
      return (
        <g {...p}>
          <path d="M36 64h128v46H36z" />
          <path d="M48 74h104v26H48z" opacity="0.5" />
          <path d="M56 84h88M64 94h72" opacity="0.3" />
        </g>
      );
    case 'curtain':
    case 'blind':
      return (
        <g {...p}>
          <path d="M46 30v96M84 30v96M120 30v96M154 30v96" />
          <path d="M40 30h120" />
          <path d="M52 44v68M90 44v68M126 44v68" opacity="0.35" />
        </g>
      );
    case 'artwork':
      return (
        <g {...p}>
          <path d="M64 34h72v84H64z" />
          <path d="M76 104l18-30 14 20 10-12 12 22z" opacity="0.6" />
          <circle cx="120" cy="58" r="6" opacity="0.5" />
        </g>
      );
    case 'mirror':
      return (
        <g {...p}>
          <path d="M70 118V72a30 30 0 0 1 60 0v46z" />
          <path d="M82 112V74a18 18 0 0 1 26-15" opacity="0.4" />
        </g>
      );
    case 'plant':
    case 'tree':
      return (
        <g {...p}>
          <path d="M84 108h32l-5 22H89z" />
          <path d="M100 108V76" />
          <path d="M100 84c-16-4-22-18-16-30 14 2 20 14 16 30zM100 90c16-2 24-14 20-28-14 0-22 12-20 28z" />
          <path d="M100 74c-6-14 0-28 12-32 6 12 0 26-12 32z" opacity="0.6" />
        </g>
      );
    case 'vase':
      return (
        <g {...p}>
          <path d="M86 62h28l-4 14c10 8 12 26 4 36H86c-8-10-6-28 4-36z" />
          <path d="M100 62V44M92 50l8-6 8 6" opacity="0.6" />
        </g>
      );
    case 'bathtub':
      return (
        <g {...p}>
          <path d="M34 74h132v22a20 20 0 0 1-20 20H54a20 20 0 0 1-20-20z" />
          <path d="M166 80h10a8 8 0 0 1 0 16h-10" opacity="0.5" />
          <path d="M54 116v8M146 116v8" />
        </g>
      );
    case 'shower':
      return (
        <g {...p}>
          <path d="M52 34v92M148 34v92M52 34h96" />
          <path d="M52 96h96" opacity="0.4" />
          <circle cx="100" cy="52" r="7" />
          <path d="M92 62l-6 14M100 62v14M108 62l6 14" opacity="0.45" />
        </g>
      );
    case 'toilet':
      return (
        <g {...p}>
          <path d="M74 60h34v18H74z" />
          <ellipse cx="100" cy="96" rx="28" ry="18" />
          <path d="M74 106v14M126 106v14" />
        </g>
      );
    case 'washbasin':
    case 'sink':
      return (
        <g {...p}>
          <ellipse cx="100" cy="80" rx="46" ry="18" />
          <path d="M58 80v18a42 16 0 0 0 84 0V80" />
          <path d="M100 62v-14M100 48h-14" opacity="0.6" />
        </g>
      );
    case 'vanity':
      return (
        <g {...p}>
          <path d="M46 76h108v40H46z" />
          <path d="M46 76h108v8H46z" opacity="0.4" />
          <path d="M92 100h16" />
          <path d="M80 62h40v14H80z" opacity="0.5" />
        </g>
      );
    case 'cabinet':
      return (
        <g {...p}>
          <path d="M56 34h88v94H56z" />
          <path d="M56 70h88M100 70v58" />
          <path d="M94 88h3M103 88h3" />
        </g>
      );
    case 'countertop':
    case 'kitchen-island':
      return (
        <g {...p}>
          <path d="M32 70h136v12H32z" />
          <path d="M44 82h112v38H44z" />
          <path d="M44 100h112" opacity="0.4" />
          <path d="M94 92h12" />
        </g>
      );
    case 'fridge':
      return (
        <g {...p}>
          <path d="M66 30h68v100H66z" />
          <path d="M66 68h68" />
          <path d="M122 44v14M122 82v20" />
        </g>
      );
    case 'washer':
    case 'dryer':
    case 'dishwasher':
      return (
        <g {...p}>
          <path d="M62 34h76v92H62z" />
          <circle cx="100" cy="88" r="24" />
          <circle cx="100" cy="88" r="14" opacity="0.4" />
          <path d="M74 48h30" />
        </g>
      );
    case 'oven':
    case 'microwave':
      return (
        <g {...p}>
          <path d="M52 46h96v62H52z" />
          <path d="M52 74h96" />
          <path d="M64 60h40M64 86h40" opacity="0.4" />
        </g>
      );
    case 'soundbar':
    case 'speaker':
      return (
        <g {...p}>
          <path d="M36 76h128v22H36z" />
          <circle cx="62" cy="87" r="5" opacity="0.5" />
          <circle cx="138" cy="87" r="5" opacity="0.5" />
        </g>
      );
    case 'projector':
      return (
        <g {...p}>
          <path d="M56 66h88v28H56z" />
          <circle cx="82" cy="80" r="9" />
          <path d="M126 72h8" opacity="0.5" />
          <path d="M56 94v10M144 94v10" opacity="0.4" />
        </g>
      );
    case 'umbrella':
      return (
        <g {...p}>
          <path d="M40 70a60 40 0 0 1 120 0z" />
          <path d="M100 70v46M84 122h32" />
        </g>
      );
    case 'pool':
      return (
        <g {...p}>
          <path d="M32 64h136v50H32z" />
          <path d="M44 84c8-6 16 6 24 0s16 6 24 0 16 6 24 0 16 6 24 0" opacity="0.5" />
          <path d="M44 100c8-6 16 6 24 0s16 6 24 0 16 6 24 0 16 6 24 0" opacity="0.35" />
        </g>
      );
    case 'deck':
    case 'pathway':
      return (
        <g {...p}>
          <path d="M30 60h140M30 76h140M30 92h140M30 108h140" opacity="0.5" />
          <path d="M30 60v56M170 60v56" />
        </g>
      );
    case 'clock':
      return (
        <g {...p}>
          <circle cx="100" cy="76" r="34" />
          <path d="M100 56v20l12 8" />
        </g>
      );
    case 'cushion':
      return (
        <g {...p}>
          <path d="M62 56h76v60H62z" />
          <path d="M70 64h60v44H70z" opacity="0.35" />
        </g>
      );
    case 'decor':
      return (
        <g {...p}>
          <path d="M74 110c-6-22 6-40 26-44 18 6 28 22 24 44z" />
          <path d="M100 66V48" opacity="0.5" />
        </g>
      );
    case 'faucet':
      return (
        <g {...p}>
          <path d="M100 104V62a18 18 0 0 1 18-18h10" />
          <path d="M128 44v10" opacity="0.5" />
          <path d="M90 104h20" />
        </g>
      );
    default:
      return (
        <g {...p}>
          <path d="M58 52h84v64H58z" />
          <path d="M58 52l16-16h84v64l-16 16" opacity="0.35" />
          <path d="M142 116l16-16" opacity="0.35" />
        </g>
      );
  }
}

export function ProductVisual({
  kind,
  colors,
  className,
  code,
}: {
  kind: string;
  colors: string[];
  className?: string;
  code?: string;
}) {
  const bg = colors[0] ?? '#D9CBB6';
  const ink = colors[2] ?? '#3A352E';
  const gid = useId().replace(/:/g, '');
  return (
    <div className={cx('relative overflow-hidden bg-sand/40', className)}>
      <svg viewBox="0 0 200 150" className="h-full w-full" role="img" aria-label={kind}>
        <defs>
          <linearGradient id={`g${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bg} stopOpacity="0.9" />
            <stop offset="100%" stopColor={bg} stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <rect width="200" height="150" fill={`url(#g${gid})`} />
        <line x1="20" y1="128" x2="180" y2="128" stroke={ink} strokeOpacity="0.18" strokeWidth="1" />
        <g style={{ color: ink }} transform="translate(0,6)">
          <Silhouette kind={kind} />
        </g>
        {code && <title>{code}</title>}
      </svg>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   Editorial architectural artwork for projects. Generated in
   SVG so it always renders, in the brand palette.
   ────────────────────────────────────────────────────────────── */

const TONES: Record<string, { wall: string; floor: string; light: string; ink: string }> = {
  living: { wall: '#E7DCCB', floor: '#C9A579', light: '#FBF3E2', ink: '#3A352E' },
  bedroom: { wall: '#E4DCCD', floor: '#B18A5C', light: '#FCF6EA', ink: '#332E28' },
  kitchen: { wall: '#EFE9DF', floor: '#CFC4B3', light: '#FDF8EF', ink: '#2E2A26' },
  bath: { wall: '#E9E4DB', floor: '#D6CCBC', light: '#F8F4EC', ink: '#312D28' },
  office: { wall: '#EAE2D5', floor: '#A9805A', light: '#FBF5E9', ink: '#2B2823' },
  garden: { wall: '#DCE2D5', floor: '#B9BFA9', light: '#F7F4E6', ink: '#333A2E' },
  villa: { wall: '#E8DFD0', floor: '#C4B29A', light: '#FCF7EC', ink: '#302B25' },
  detail: { wall: '#EDE5D8', floor: '#B08A5E', light: '#FBF4E6', ink: '#332D26' },
  studio: { wall: '#E7DCCB', floor: '#C9A579', light: '#FBF3E2', ink: '#3A352E' },
};

export function ProjectVisual({
  variant = 'living',
  className,
  ratio = 'landscape',
}: {
  variant?: string;
  className?: string;
  ratio?: 'landscape' | 'portrait' | 'square';
}) {
  const tone = TONES[variant] ?? TONES.living;
  const id = useId().replace(/:/g, '');
  const aspect = ratio === 'portrait' ? 'aspect-[3/4]' : ratio === 'square' ? 'aspect-square' : 'aspect-[4/3]';

  return (
    <div className={cx('relative overflow-hidden', aspect, className)}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id={`w${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={tone.wall} />
            <stop offset="100%" stopColor={tone.light} />
          </linearGradient>
          <linearGradient id={`l${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tone.light} stopOpacity="0.95" />
            <stop offset="100%" stopColor={tone.light} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tone.floor} stopOpacity="0.55" />
            <stop offset="100%" stopColor={tone.floor} stopOpacity="0.95" />
          </linearGradient>
        </defs>

        <rect width="400" height="300" fill={`url(#w${id})`} />
        {/* floor plane */}
        <path d="M0 214 L400 196 L400 300 L0 300 Z" fill={`url(#f${id})`} />
        <g stroke={tone.ink} strokeOpacity="0.12">
          {[228, 244, 262, 282].map((y, index) => (
            <path key={y} d={`M0 ${y} L400 ${y - (index + 1) * 4}`} />
          ))}
          {[40, 120, 200, 280, 360].map((x) => (
            <path key={x} d={`M${x} 300 L${200 + (x - 200) * 0.72} 206`} />
          ))}
        </g>
        <path d="M0 214 L400 196" stroke={tone.ink} strokeOpacity="0.3" />
        {/* rug */}
        <ellipse cx="152" cy="252" rx="112" ry="30" fill={tone.ink} fillOpacity="0.07" />
        <ellipse cx="152" cy="252" rx="112" ry="30" fill="none" stroke={tone.ink} strokeOpacity="0.18" />
        {/* window with daylight */}
        <rect x="236" y="34" width="118" height="150" fill={tone.light} opacity="0.9" />
        <rect x="236" y="34" width="118" height="150" fill="none" stroke={tone.ink} strokeOpacity="0.35" strokeWidth="1.5" />
        <line x1="295" y1="34" x2="295" y2="184" stroke={tone.ink} strokeOpacity="0.25" />
        <line x1="236" y1="108" x2="354" y2="108" stroke={tone.ink} strokeOpacity="0.25" />
        <path d="M236 184 L330 300 L400 300 L354 184 Z" fill={`url(#l${id})`} opacity="0.5" />

        {variant === 'kitchen' ? (
          <g stroke={tone.ink} fill="none" strokeOpacity="0.5" strokeWidth="1.4">
            <rect x="34" y="150" width="180" height="12" fill={tone.ink} fillOpacity="0.75" stroke="none" />
            <rect x="34" y="162" width="180" height="52" fill={tone.light} fillOpacity="0.5" />
            <line x1="94" y1="162" x2="94" y2="214" />
            <line x1="154" y1="162" x2="154" y2="214" />
            <path d="M60 128 h34 v22 h-34 z" fill={tone.light} fillOpacity="0.4" />
            <path d="M96 138 h52" />
            <circle cx="118" cy="120" r="14" fill={tone.light} fillOpacity="0.6" />
            <path d="M118 96 v10" />
          </g>
        ) : variant === 'bedroom' ? (
          <g stroke={tone.ink} fill="none" strokeOpacity="0.45" strokeWidth="1.4">
            <rect x="34" y="120" width="16" height="100" fill={tone.ink} fillOpacity="0.65" stroke="none" />
            <rect x="50" y="168" width="150" height="52" fill={tone.light} fillOpacity="0.65" />
            <rect x="50" y="150" width="150" height="18" fill={tone.light} fillOpacity="0.45" />
            <rect x="62" y="140" width="44" height="12" fill={tone.light} fillOpacity="0.85" />
            <path d="M50 220 v16 M200 220 v16" />
            <circle cx="230" cy="112" r="12" fill={tone.light} fillOpacity="0.7" />
          </g>
        ) : variant === 'bath' ? (
          <g stroke={tone.ink} fill="none" strokeOpacity="0.45" strokeWidth="1.4">
            <path d="M34 176 h150 v18 a26 26 0 0 1 -26 26 h-98 a26 26 0 0 1 -26 -26 z" fill={tone.light} fillOpacity="0.65" />
            <path d="M184 184 h12 a8 8 0 0 1 0 16 h-12" />
            <path d="M34 156 h150" strokeOpacity="0.25" />
            <circle cx="232" cy="128" r="10" fill={tone.light} fillOpacity="0.7" />
            <path d="M224 140 l-4 12 M232 140 v12 M240 140 l4 12" strokeOpacity="0.3" />
          </g>
        ) : variant === 'office' ? (
          <g stroke={tone.ink} fill="none" strokeOpacity="0.45" strokeWidth="1.4">
            <rect x="34" y="152" width="160" height="10" fill={tone.ink} fillOpacity="0.7" stroke="none" />
            <path d="M46 162 v52 M182 162 v52" />
            <rect x="58" y="126" width="46" height="26" fill={tone.light} fillOpacity="0.6" />
            <path d="M104 152 h34" />
            <rect x="214" y="60" width="8" height="154" fill={tone.light} fillOpacity="0.5" />
            <path d="M204 92 h34 M204 120 h34 M204 148 h34" strokeOpacity="0.3" />
          </g>
        ) : variant === 'garden' ? (
          <g stroke={tone.ink} fill="none" strokeOpacity="0.4" strokeWidth="1.4">
            <rect x="30" y="182" width="150" height="14" fill={tone.light} fillOpacity="0.55" />
            <rect x="30" y="196" width="150" height="40" fill={tone.ink} fillOpacity="0.08" />
            <path d="M56 182 v-30 h40 v30" fill={tone.light} fillOpacity="0.35" />
            <circle cx="286" cy="150" r="40" fill={tone.ink} fillOpacity="0.12" />
            <path d="M286 190 v46" />
            <path d="M180 236 c22 -18 44 -18 66 0" strokeOpacity="0.3" />
          </g>
        ) : variant === 'villa' ? (
          <g stroke={tone.ink} fill="none" strokeOpacity="0.4" strokeWidth="1.4">
            <path d="M20 214 L120 120 L220 214" fill={tone.light} fillOpacity="0.35" />
            <rect x="70" y="170" width="34" height="44" fill={tone.ink} fillOpacity="0.15" />
            <rect x="130" y="160" width="60" height="54" fill={tone.light} fillOpacity="0.55" />
            <path d="M160 160 v54 M130 187 h60" strokeOpacity="0.25" />
          </g>
        ) : (
          <g stroke={tone.ink} fill="none" strokeOpacity="0.6" strokeWidth="1.5">
            {/* sofa */}
            <rect x="36" y="148" width="176" height="42" fill={tone.light} fillOpacity="0.75" />
            <path d="M36 190 v34 M212 190 v34" />
            <path d="M44 148 v-20 a8 8 0 0 1 8 -8 h144 a8 8 0 0 1 8 8 v20" fill={tone.light} fillOpacity="0.45" />
            <path d="M44 148 v-14 a6 6 0 0 1 6 -6 h16 v20" fill={tone.ink} fillOpacity="0.1" />
            <path d="M188 148 v-14 a6 6 0 0 1 6 -6 h14 v20" fill={tone.ink} fillOpacity="0.1" />
            <rect x="82" y="156" width="36" height="24" fill={tone.ink} fillOpacity="0.14" />
            <rect x="126" y="156" width="36" height="24" fill={tone.ink} fillOpacity="0.14" />
            {/* coffee table */}
            <path d="M92 214 h72 v6 h-72 z" fill={tone.light} fillOpacity="0.8" />
            <path d="M100 220 v18 M156 220 v18" />
            {/* pendant */}
            <path d="M226 0 v40" />
            <circle cx="226" cy="50" r="11" fill={tone.light} fillOpacity="0.95" />
            {/* floor lamp */}
            <path d="M254 214 v-46 q0 -18 20 -18" />
            <path d="M264 150 h20 l-4 14 h-12 z" fill={tone.light} fillOpacity="0.7" />
            {/* artwork */}
            <rect x="58" y="62" width="44" height="56" fill={tone.light} fillOpacity="0.5" />
            <path d="M64 108 l12 -18 9 12 7 -8 8 14 z" fill={tone.ink} fillOpacity="0.16" />
          </g>
        )}

        {/* pendant light */}
        <g stroke={tone.ink} strokeOpacity="0.5" fill="none">
          <path d="M196 0 v34" />
          <circle cx="196" cy="44" r="10" fill={tone.light} fillOpacity="0.9" />
        </g>
        {/* plant */}
        <g stroke={tone.ink} fill="none" strokeOpacity="0.4">
          <path d="M364 214 v-26" />
          <path d="M364 196 c-12 -4 -16 -16 -10 -24 10 2 14 12 10 24 z" fill={tone.ink} fillOpacity="0.12" />
          <path d="M364 202 c12 -2 18 -12 14 -22 -10 0 -16 10 -14 22 z" fill={tone.ink} fillOpacity="0.12" />
          <path d="M354 214 h20 l-3 16 h-14 z" fill={tone.ink} fillOpacity="0.18" />
        </g>
      </svg>
    </div>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cx('flex flex-col leading-none', className)}>
      <span
        className={cx(
          'font-display text-[22px] font-normal tracking-[0.22em] sm:text-[25px]',
          light ? 'text-ivory' : 'text-charcoal',
        )}
      >
        NOURI
      </span>
      <span
        className={cx(
          'mt-1 text-[8px] font-medium uppercase tracking-[0.42em]',
          light ? 'text-ivory/60' : 'text-stone',
        )}
      >
        Design Studio
      </span>
    </span>
  );
}
