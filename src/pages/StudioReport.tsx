import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useFetch } from '../lib/useFetch';
import { MiniPlan } from '../studio/MiniPlan';
import { roomArea } from '../studio/placement';
import { estimateRoom } from '../studio/pricing';
import { materialQuantities, roomSurfaces } from '../lib/geometry';
import { PRODUCT_BY_ID } from '../data/catalog';
import { materialLabel } from '../data/materials';
import { styleLabel } from '../data/rooms';
import { formatArea, formatDate, formatLength, formatPrice, parseList } from '../lib/format';
import { SITE } from '../data/site';
import type { Project } from '../lib/types';

export default function StudioReport() {
  const { id } = useParams();
  const { fa, t } = useI18n();
  const [params] = useSearchParams();
  const { data, loading, error } = useFetch<{ project: Project }>(id ? `/projects/${id}` : null, [id]);

  const roomId = params.get('room');
  const rooms = useMemo(() => {
    const all = data?.project.rooms ?? [];
    if (!roomId) return all;
    const selected = all.filter((r) => r.id === roomId);
    return selected.length ? selected : all;
  }, [data, roomId]);

  if (loading) return <div className="p-10 text-sm text-stone">{t('common.loading')}</div>;
  if (error || !data) return <div className="p-10 text-sm text-stone">{fa ? 'پروژه یافت نشد.' : 'Project not found.'}</div>;

  const project = data.project;
  const allPlacements = project.placements;

  return (
    <div className="min-h-screen bg-ivory">
      <div className="no-print sticky top-0 z-10 flex items-center justify-between border-b border-line bg-cream px-6 py-3">
        <Link to={`/studio/${project.id}`} className="text-[11px] uppercase tracking-[0.14em] text-stone hover:text-charcoal">
          ← {fa ? 'بازگشت به استودیو' : 'Back to studio'}
        </Link>
        <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
          <Printer size={12} /> {t('studio.printReport')}
        </button>
      </div>

      <div className="mx-auto max-w-[900px] px-6 py-10 print:px-0 print:py-0">
        <header className="flex items-start justify-between border-b border-charcoal/20 pb-6">
          <div>
            <p className="font-display text-2xl tracking-[0.22em]">NOURI</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.4em] text-stone">Design Studio</p>
          </div>
          <div className="text-end text-[11px] text-charcoal/60">
            <p>{SITE.email}</p>
            <p>{SITE.phone}</p>
            <p>{formatDate(new Date(), fa)}</p>
          </div>
        </header>

        <section className="mt-8">
          <p className="eyebrow">{fa ? 'گزارش طراحی' : 'Design report'}</p>
          <h1 className="display mt-2 text-4xl">{project.name}</h1>
          <div className="mt-4 grid grid-cols-2 gap-4 border-y border-line py-4 text-[12px] sm:grid-cols-4">
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-stone">{fa ? 'سبک' : 'Style'}</p>
              <p className="mt-1">{styleLabel(project.style, fa)}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-stone">{fa ? 'نوع ملک' : 'Property'}</p>
              <p className="mt-1">{project.propertyType}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-stone">{t('common.area')}</p>
              <p className="mt-1">{formatArea(project.totalArea, fa)}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-stone">{fa ? 'اتاق‌ها' : 'Rooms'}</p>
              <p className="mt-1">{project.rooms.length}</p>
            </div>
          </div>
          {project.description && <p className="mt-4 text-[13px] leading-relaxed text-charcoal/70">{project.description}</p>}
        </section>

        {rooms.map((room) => {
          const roomPlacements = allPlacements.filter((p) => p.roomId === room.id);
          const budget = estimateRoom(room, roomPlacements);
          const surfaces = roomSurfaces(room);
          const quantities = materialQuantities(room);
          const palette = Array.from(
            new Set([
              room.wallColor,
              room.ceilingColor,
              ...roomPlacements.map((p) => p.color ?? parseList<string>(PRODUCT_BY_ID[p.productId]?.colors)[0] ?? '#D9CBB6'),
            ]),
          ).slice(0, 6) as string[];

          return (
            <section key={room.id} className="print-page mt-10 border-t border-charcoal/20 pt-6">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="eyebrow">{fa ? 'اتاق' : 'Room'}</p>
                  <h2 className="display mt-1 text-2xl">{room.name}</h2>
                  <p className="mt-1 text-[11px] text-stone" dir="ltr">
                    {formatLength(room.width, 'm', fa)} × {formatLength(room.depth, 'm', fa)} × {formatLength(room.height, 'm', fa)}
                  </p>
                </div>
                <div className="text-end text-[11px]">
                  <p className="text-stone">{t('studio.area')}</p>
                  <p className="font-display text-xl">{formatArea(roomArea(room), fa)}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="border border-line bg-cream p-2">
                  <MiniPlan room={room} placements={roomPlacements} className="h-56 w-full" />
                  <p className="px-1 pt-1 text-[9px] uppercase tracking-[0.14em] text-stone">
                    {fa ? 'پلان دوبعدی' : '2D plan'} · 1:50
                  </p>
                </div>
                <div className="space-y-3 text-[11px]">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.16em] text-stone">{t('studio.palette')}</p>
                    <div className="mt-1 flex gap-1">
                      {palette.map((color) => (
                        <span key={color} className="h-6 flex-1 border border-charcoal/5" style={{ background: color }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.16em] text-stone">{t('common.material')}</p>
                    <p className="mt-1">
                      {t('studio.floorMaterial')}: {materialLabel(room.floorMaterial, fa)}
                    </p>
                    <p>
                      {fa ? 'دیوار' : 'Walls'}: {materialLabel(room.wallMaterial, fa)}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="border border-line p-2">
                      <p className="text-[9px] uppercase tracking-[0.12em] text-stone">{fa ? 'کف' : 'Floor'}</p>
                      <p>{quantities.floor.toFixed(1)} m²</p>
                    </div>
                    <div className="border border-line p-2">
                      <p className="text-[9px] uppercase tracking-[0.12em] text-stone">{fa ? 'دیوار' : 'Walls'}</p>
                      <p>{quantities.walls.toFixed(1)} m²</p>
                    </div>
                    <div className="border border-line p-2">
                      <p className="text-[9px] uppercase tracking-[0.12em] text-stone">{fa ? 'سقف' : 'Ceiling'}</p>
                      <p>{surfaces.ceilingArea.toFixed(1)} m²</p>
                    </div>
                    <div className="border border-line p-2">
                      <p className="text-[9px] uppercase tracking-[0.12em] text-stone">{fa ? 'نور' : 'Light'}</p>
                      <p dir="ltr">{room.lighting.warmth} K</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-[9px] uppercase tracking-[0.16em] text-stone">
                  {t('studio.furnitureList')} ({roomPlacements.length})
                </p>
                <table className="mt-2 w-full border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-charcoal/20 text-start text-[9px] uppercase tracking-[0.12em] text-stone">
                      <th className="py-1.5 text-start">{fa ? 'محصول' : 'Product'}</th>
                      <th className="py-1.5 text-start">{fa ? 'کد' : 'Code'}</th>
                      <th className="py-1.5 text-start">{fa ? 'ابعاد (cm)' : 'Dimensions (cm)'}</th>
                      <th className="py-1.5 text-start">{fa ? 'متریال' : 'Material'}</th>
                      <th className="py-1.5 text-end">{t('common.price')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roomPlacements.map((placement) => {
                      const product = PRODUCT_BY_ID[placement.productId];
                      return (
                        <tr key={placement.id} className="border-b border-line/60">
                          <td className="py-1.5">{product ? (fa ? product.nameFa : product.name) : placement.productId}</td>
                          <td className="py-1.5 text-stone">{product?.code}</td>
                          <td className="py-1.5" dir="ltr">
                            {Math.round(placement.width * 100)} × {Math.round(placement.depth * 100)} ×{' '}
                            {Math.round(placement.height * 100)}
                          </td>
                          <td className="py-1.5">{product ? (fa ? product.materialFa : product.material) : '—'}</td>
                          <td className="py-1.5 text-end">{formatPrice(product?.price ?? 0, fa)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 border-t border-charcoal/20 pt-3">
                <div className="ms-auto max-w-xs space-y-1 text-[11px]">
                  {budget.lines.map((line) => (
                    <div key={line.key} className="flex justify-between">
                      <span className="text-charcoal/60">{fa ? line.labelFa : line.label}</span>
                      <span>{formatPrice(line.amount, fa)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-line pt-1 text-[12px] font-medium">
                    <span>{t('studio.budget')}</span>
                    <span>{formatPrice(budget.total, fa)}</span>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        <footer className="mt-10 border-t border-charcoal/20 pt-4 text-[10px] leading-relaxed text-stone">
          <p>
            {fa
              ? 'این گزارش از داده واقعی پروژه تولید شده است. ابعاد و بودجه قابل ویرایش هستند و پیشنهاد قطعی نیستند.'
              : 'This report is generated from the real project data. Dimensions and budget are editable and are not a fixed offer.'}
          </p>
          <p className="mt-1">
            {SITE.name} · {fa ? SITE.addressFa : SITE.address}
          </p>
        </footer>
      </div>
    </div>
  );
}
