import { useState } from 'react';
import { Download, Printer, Share2 } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { PRODUCT_BY_ID } from '../data/catalog';
import { MATERIAL_BY_ID, materialLabel } from '../data/materials';
import { roomArea } from './placement';
import { estimateRoom } from './pricing';
import { materialQuantities, roomSurfaces } from '../lib/geometry';
import { formatArea, formatDateTime, formatLength, formatPrice, parseList } from '../lib/format';
import { ProductThumb } from './three/ProductThumb';
import { Button } from '../components/ui/primitives';
import { patch } from '../lib/api';
import type { Project } from '../lib/types';

export function SummaryPanel({ project }: { project: Project }) {
  const { fa, t } = useI18n();
  const { rooms, activeRoomId, placements, selected } = useStudio();
  const room = rooms.find((r) => r.id === activeRoomId);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!room) return <p className="p-4 text-[11px] text-stone">{t('studio.needRoom')}</p>;

  const roomPlacements = placements.filter((p) => p.roomId === room.id);
  const budget = estimateRoom(room, roomPlacements);
  const surfaces = roomSurfaces(room);
  const quantities = materialQuantities(room);
  const floorMaterial = MATERIAL_BY_ID[room.floorMaterial];
  const wallMaterial = MATERIAL_BY_ID[room.wallMaterial];

  const palette = Array.from(
    new Set([
      room.wallColor,
      room.ceilingColor,
      floorMaterial?.color ?? '#C9A579',
      ...roomPlacements.map((p) => p.color ?? parseList<string>(PRODUCT_BY_ID[p.productId]?.colors)[0] ?? '#D9CBB6'),
    ]),
  ).slice(0, 6) as string[];

  const saveVersion = async () => {
    setSaving(true);
    try {
      await patch(`/projects/${project.id}/versions`, {
        name: `${room.name} — ${new Date().toLocaleDateString('en-GB')}`,
        rooms,
        placements,
      });
      setMessage(fa ? 'نسخه ذخیره شد.' : 'Version saved.');
    } catch {
      setMessage(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const downloadJson = () => {
    const payload = {
      project: { id: project.id, name: project.name, style: project.style, unit: project.unit },
      rooms,
      placements,
      budget,
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name.replace(/\s+/g, '-').toLowerCase()}-design.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="thin-scrollbar h-full overflow-y-auto">
      <div className="border-b border-line p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.summary')}</p>
        <p className="mt-1 font-display text-lg leading-tight">{room.name}</p>
        <p className="text-[10px] text-stone">
          {formatLength(room.width, 'm', fa)} × {formatLength(room.depth, 'm', fa)} × {formatLength(room.height, 'm', fa)}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
          {[
            [t('studio.area'), formatArea(roomArea(room), fa)],
            [t('studio.wallArea'), formatArea(surfaces.wallArea, fa)],
            [fa ? 'سقف' : 'Ceiling', formatLength(room.height, 'm', fa)],
          ].map(([label, value]) => (
            <div key={label} className="border border-line bg-ivory px-1 py-1.5">
              <p className="text-[8px] uppercase tracking-[0.12em] text-stone">{label}</p>
              <p className="mt-0.5 text-[10px]">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-b border-line p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.palette')}</p>
        <div className="mt-1.5 flex gap-1">
          {palette.map((color) => (
            <span key={color} className="h-8 flex-1 border border-charcoal/5" style={{ background: color }} title={color} />
          ))}
        </div>
        <div className="mt-3 space-y-1 text-[11px]">
          <div className="flex justify-between">
            <span className="text-charcoal/55">{t('studio.floorMaterial')}</span>
            <span>{materialLabel(room.floorMaterial, fa)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-charcoal/55">{fa ? 'متریال دیوار' : 'Wall material'}</span>
            <span>{materialLabel(room.wallMaterial, fa)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-charcoal/55">{t('studio.materialsEstimate')}</span>
            <span dir="ltr">
              {quantities.floor.toFixed(1)} / {quantities.walls.toFixed(1)} m²
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-charcoal/55">{t('studio.lighting')}</span>
            <span dir="ltr">{room.lighting.warmth} K</span>
          </div>
        </div>
      </div>

      <div className="border-b border-line p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">
          {t('studio.furnitureList')} ({roomPlacements.length})
        </p>
        <div className="mt-2 space-y-1">
          {roomPlacements.map((placement) => {
            const product = PRODUCT_BY_ID[placement.productId];
            if (!product) return null;
            return (
              <div
                key={placement.id}
                className={`flex items-center gap-2 border-b border-line/70 py-1 ${selected.includes(placement.id) ? 'bg-sand/40' : ''}`}
              >
                <ProductThumb
                  kind={product.procedural}
                  width={product.width}
                  height={product.height}
                  depth={product.depth}
                  colors={parseList<string>(product.colors)}
                  material={product.material}
                  className="h-8 w-10 shrink-0 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] font-medium">{fa ? product.nameFa : product.name}</p>
                  <p className="text-[9px] text-stone" dir="ltr">
                    {Math.round(placement.width * 100)}×{Math.round(placement.depth * 100)}×
                    {Math.round(placement.height * 100)} cm
                  </p>
                </div>
                <span className="text-[10px] text-charcoal/70">{formatPrice(product.price, fa)}</span>
              </div>
            );
          })}
          {!roomPlacements.length && <p className="text-[10px] text-stone">{t('common.empty')}</p>}
        </div>
      </div>

      <div className="border-b border-line p-3">
        <div className="space-y-1">
          {budget.lines.map((line) => (
            <div key={line.key} className="flex items-center justify-between text-[10px]">
              <span className="text-charcoal/55">{fa ? line.labelFa : line.label}</span>
              <span>{formatPrice(line.amount, fa)}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-[12px]">
          <span>{t('studio.budget')}</span>
          <span className="font-medium">{formatPrice(budget.total, fa)}</span>
        </div>
      </div>

      <div className="space-y-1 p-3">
        <Button size="sm" variant="quiet" className="w-full" onClick={saveVersion} disabled={saving}>
          {saving ? t('common.saving') : t('studio.saveVersion')}
        </Button>
        <a
          href={`/studio/${project.id}/report?room=${room.id}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-quiet btn-sm w-full"
        >
          <Printer size={11} /> {t('studio.printReport')}
        </a>
        <Button size="sm" variant="quiet" className="w-full" onClick={downloadJson}>
          <Download size={11} /> JSON
        </Button>
        {project.shareEnabled && project.shareToken && (
          <Button
            size="sm"
            variant="quiet"
            className="w-full"
            onClick={() => {
              navigator.clipboard?.writeText(`${window.location.origin}/share/${project.shareToken}`);
              setMessage(fa ? 'لینک کپی شد.' : 'Link copied.');
            }}
          >
            <Share2 size={11} /> {t('dash.shareLink')}
          </Button>
        )}
        {message && <p className="pt-1 text-[10px] text-brass">{message}</p>}
        <p className="pt-2 text-[9px] text-stone">
          {fa ? 'آخرین ذخیره: ' : 'Last saved: '}
          {formatDateTime(useStudio.getState().savedAt ?? project.updatedAt, fa)}
        </p>
      </div>
    </div>
  );
}
