import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Move, RotateCw, Maximize2, Gauge, MousePointerClick, Check, X } from 'lucide-react';
import * as THREE from 'three';
import { useI18n } from '../lib/i18n';
import { useStudio, type Quality, type TransformMode } from './store';
import { roomBounds } from './placement';
import { SceneStage } from './three/SceneStage';
import { cx } from '../components/ui/primitives';

const MODES: { key: TransformMode; icon: typeof Move; en: string; fa: string }[] = [
  { key: 'translate', icon: Move, en: 'Move', fa: 'جابه‌جایی' },
  { key: 'rotate', icon: RotateCw, en: 'Rotate', fa: 'چرخش' },
  { key: 'scale', icon: Maximize2, en: 'Scale', fa: 'مقیاس' },
];

const QUALITIES: { key: Quality; en: string; fa: string }[] = [
  { key: 'high', en: 'High', fa: 'بالا' },
  { key: 'balanced', en: 'Balanced', fa: 'متعادل' },
  { key: 'low', en: 'Fast', fa: 'سریع' },
];

/** Keyboard shortcuts keep the 3D editor precise without leaving the viewport. */
function useKeyboardEditing() {
  const rooms = useStudio((state) => state.rooms);
  const activeRoomId = useStudio((state) => state.activeRoomId);
  const selected = useStudio((state) => state.selected);
  const placements = useStudio((state) => state.placements);
  const updatePlacement = useStudio((state) => state.updatePlacement);
  const beginHistory = useStudio((state) => state.beginHistory);
  const rotateSelected = useStudio((state) => state.rotateSelected);
  const deleteSelected = useStudio((state) => state.deleteSelected);
  const select = useStudio((state) => state.select);
  const setTransformMode = useStudio((state) => state.setTransformMode);
  const placing = useStudio((state) => state.placing);
  const setPlacing = useStudio((state) => state.setPlacing);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.key === 'Escape') {
        if (placing) setPlacing(null);
        else select([]);
        return;
      }
      if (event.key === 'Enter' && placing) {
        setPlacing(null);
        return;
      }
      if (event.key === '1') return setTransformMode('translate');
      if (event.key === '2') return setTransformMode('rotate');
      if (event.key === '3') return setTransformMode('scale');
      if ((event.key === 'Delete' || event.key === 'Backspace') && selected.length) {
        event.preventDefault();
        deleteSelected();
        return;
      }
      if ((event.key === 'r' || event.key === 'R') && selected.length) {
        beginHistory();
        rotateSelected((event.shiftKey ? -1 : 1) * (Math.PI / 12));
        return;
      }
      const step = event.shiftKey ? 0.25 : 0.05;
      const vectors: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      const delta = vectors[event.key];
      if (!delta || !selected.length) return;
      event.preventDefault();
      const room = rooms.find((item) => item.id === activeRoomId);
      const bounds = room ? roomBounds(room) : null;
      selected.forEach((id) => {
        const placement = placements.find((item) => item.id === id);
        if (!placement) return;
        const nextX = placement.x + delta[0];
        const nextZ = placement.z + delta[1];
        updatePlacement(id, {
          x: bounds ? THREE.MathUtils.clamp(nextX, bounds.minX + 0.05, bounds.maxX - 0.05) : nextX,
          z: bounds ? THREE.MathUtils.clamp(nextZ, bounds.minZ + 0.05, bounds.maxZ - 0.05) : nextZ,
        });
      });
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [
    rooms,
    activeRoomId,
    selected,
    placements,
    updatePlacement,
    beginHistory,
    rotateSelected,
    deleteSelected,
    select,
    setTransformMode,
    placing,
    setPlacing,
  ]);
}

export function Scene3D() {
  const { fa } = useI18n();
  const rooms = useStudio((state) => state.rooms);
  const activeRoomId = useStudio((state) => state.activeRoomId);
  const camera = useStudio((state) => state.camera);
  const quality = useStudio((state) => state.quality);
  const setQuality = useStudio((state) => state.setQuality);
  const transformMode = useStudio((state) => state.transformMode);
  const setTransformMode = useStudio((state) => state.setTransformMode);
  const placing = useStudio((state) => state.placing);
  const setPlacing = useStudio((state) => state.setPlacing);
  const placements = useStudio((state) => state.placements);

  useKeyboardEditing();

  const room = rooms.find((item) => item.id === activeRoomId);
  if (!room) {
    return (
      <div className="flex h-full items-center justify-center bg-[#EDE6DA] text-sm text-stone">
        {fa ? 'ابتدا یک اتاق اضافه کنید.' : 'Add a room to see it in 3D.'}
      </div>
    );
  }

  const bounds = roomBounds(room);
  const placingObject = placements.find((item) => item.id === placing);

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={quality === 'high' ? [1, 2] : quality === 'balanced' ? [1, 1.5] : [0.7, 1]}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false }}
        camera={{
          position: [bounds.width * 1.5, room.height * 1.4, bounds.depth * 2.4],
          fov: camera === 'walk' ? 72 : 42,
          near: 0.05,
          far: 140,
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <Suspense fallback={null}>
          <SceneStage room={room} />
        </Suspense>
      </Canvas>

      {/* viewport controls */}
      <div className="pointer-events-auto absolute end-3 top-3 flex flex-col items-end gap-2">
        <div className="flex border border-line bg-cream/95 p-0.5 shadow-sm backdrop-blur">
          {MODES.map((mode) => (
            <button
              key={mode.key}
              onClick={() => setTransformMode(mode.key)}
              title={fa ? mode.fa : mode.en}
              className={cx(
                'flex items-center gap-1 px-2 py-1.5 text-[10px] uppercase tracking-[0.1em] transition-colors',
                transformMode === mode.key ? 'bg-charcoal text-ivory' : 'text-charcoal/60 hover:text-charcoal',
              )}
            >
              <mode.icon size={11} />
              <span className="hidden lg:inline">{fa ? mode.fa : mode.en}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 border border-line bg-cream/95 px-1.5 py-1 shadow-sm backdrop-blur">
          <Gauge size={11} className="text-charcoal/50" />
          {QUALITIES.map((item) => (
            <button
              key={item.key}
              onClick={() => setQuality(item.key)}
              className={cx(
                'px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] transition-colors',
                quality === item.key ? 'text-charcoal' : 'text-charcoal/40 hover:text-charcoal/70',
              )}
            >
              {fa ? item.fa : item.en}
            </button>
          ))}
        </div>
      </div>

      {placingObject && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-16 mx-auto flex w-fit items-center gap-3 border border-charcoal/20 bg-cream/95 px-3 py-2 shadow-lg backdrop-blur">
          <MousePointerClick size={14} className="text-brass" />
          <span className="text-[11px] text-charcoal/80">
            {fa
              ? 'نشانگر را حرکت دهید و برای چیدمان کلیک کنید'
              : 'Move the pointer to position, then click to place'}
          </span>
          <button onClick={() => setPlacing(null)} className="flex items-center gap-1 bg-charcoal px-2 py-1 text-[10px] text-ivory">
            <Check size={10} /> {fa ? 'تأیید' : 'Place'}
          </button>
          <button onClick={() => setPlacing(null)} className="text-charcoal/50 hover:text-charcoal" title={fa ? 'بستن' : 'Dismiss'}>
            <X size={12} />
          </button>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.16em] text-charcoal/50">
        <span className="bg-cream/85 px-2 py-1">{room.name}</span>
        <span className="bg-cream/85 px-2 py-1" dir="ltr">
          {room.width.toFixed(2)} × {room.depth.toFixed(2)} × {room.height.toFixed(2)} m
        </span>
        <span className="bg-cream/85 px-2 py-1">{room.lighting.night ? (fa ? 'شب' : 'Night') : fa ? 'روز' : 'Day'}</span>
      </div>

      {camera === 'walk' && (
        <div className="pointer-events-none absolute bottom-3 right-3 bg-cream/85 px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-charcoal/50">
          WASD / arrows
        </div>
      )}
    </div>
  );
}
