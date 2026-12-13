import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import { useFetch } from '../lib/useFetch';
import { Logo } from '../components/site/visuals';
import { MiniPlan } from '../studio/MiniPlan';
import { roomArea } from '../studio/placement';
import { estimateRoom } from '../studio/pricing';
import { PRODUCT_BY_ID } from '../data/catalog';
import { materialLabel } from '../data/materials';
import { styleLabel } from '../data/rooms';
import { formatArea, formatDate, formatLength, formatPrice, parseList } from '../lib/format';
import { ButtonLink, Spinner, cx } from '../components/ui/primitives';
import type { Placement, Room } from '../lib/types';

type SharedProject = {
  id: string;
  name: string;
  propertyType: string;
  totalArea: number;
  style: string;
  unit: string;
  owner: string;
  updatedAt: string;
  rooms: Room[];
  placements: Placement[];
};

export default function SharedProject() {
  const { token } = useParams();
  const { t, fa } = useI18n();
  const { data, loading, error } = useFetch<{ project: SharedProject }>(token ? `/share/${token}` : null, [token]);
  const [activeId, setActiveId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ivory px-6 text-center">
        <Logo />
        <h1 className="display mt-4 text-3xl">{fa ? 'این لینک در دسترس نیست' : 'This link is not available'}</h1>
        <p className="max-w-sm text-[13px] text-stone">
          {fa
            ? 'اشتراک‌گذاری این پروژه غیرفعال شده یا لینک نامعتبر است.'
            : 'Sharing for this project is turned off, or the link is invalid.'}
        </p>
        <ButtonLink to="/">{t('nav.home')}</ButtonLink>
      </div>
    );
  }

  const project = data.project;
  const room = project.rooms.find((r) => r.id === activeId) ?? project.rooms[0];
  const roomPlacements = room ? project.placements.filter((p) => p.roomId === room.id) : [];
  const budget = room ? estimateRoom(room, roomPlacements) : null;

  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-line">
        <div className="container-x flex h-16 items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-[10px] uppercase tracking-[0.16em] text-stone sm:inline">
              {fa ? 'نمای اشتراکی' : 'Shared view'}
            </span>
            <ButtonLink to="/new-project" size="sm">
              {t('common.startDesigning')}
            </ButtonLink>
          </div>
        </div>
      </header>

      <div className="container-x py-10">
        <p className="eyebrow">{fa ? 'پروژه اشتراکی' : 'Shared project'}</p>
        <h1 className="display mt-3 text-4xl">{project.name}</h1>
        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-y border-line py-4 text-[12px]">
          <span className="text-stone">
            {fa ? 'کارفرما' : 'Client'}: <span className="text-charcoal">{project.owner}</span>
          </span>
          <span className="text-stone">
            {t('common.style')}: <span className="text-charcoal">{styleLabel(project.style, fa)}</span>
          </span>
          <span className="text-stone">
            {t('common.area')}: <span className="text-charcoal">{formatArea(project.totalArea, fa)}</span>
          </span>
          <span className="text-stone">
            {fa ? 'آخرین ویرایش' : 'Updated'}: <span className="text-charcoal">{formatDate(project.updatedAt, fa)}</span>
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {project.rooms.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveId(item.id)}
              className={cx('chip', room?.id === item.id && 'chip-active')}
            >
              {item.name}
            </button>
          ))}
        </div>

        {room && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="border border-line bg-cream p-3">
              <MiniPlan room={room} placements={roomPlacements} className="h-[340px] w-full" />
              <div className="flex items-center justify-between border-t border-line px-1 pt-2 text-[10px] uppercase tracking-[0.14em] text-stone">
                <span>{room.name}</span>
                <span dir="ltr">
                  {formatLength(room.width, 'm', fa)} × {formatLength(room.depth, 'm', fa)} ×{' '}
                  {formatLength(room.height, 'm', fa)}
                </span>
              </div>
            </div>

            <div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  [t('studio.area'), formatArea(roomArea(room), fa)],
                  [fa ? 'اشیاء' : 'Objects', String(roomPlacements.length)],
                  [fa ? 'نور' : 'Light', `${room.lighting.warmth} K`],
                ].map(([label, value]) => (
                  <div key={label} className="border border-line bg-cream px-2 py-3">
                    <p className="text-[9px] uppercase tracking-[0.12em] text-stone">{label}</p>
                    <p className="mt-1 text-[12px]">{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.furnitureList')}</p>
                <table className="mt-2 w-full text-[11px]">
                  <tbody>
                    {roomPlacements.map((placement) => {
                      const product = PRODUCT_BY_ID[placement.productId];
                      return (
                        <tr key={placement.id} className="border-b border-line/60">
                          <td className="py-1.5">{product ? (fa ? product.nameFa : product.name) : placement.productId}</td>
                          <td className="py-1.5 text-stone" dir="ltr">
                            {Math.round(placement.width * 100)}×{Math.round(placement.depth * 100)} cm
                          </td>
                          <td className="py-1.5 text-end">{formatPrice(product?.price ?? 0, fa)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 border border-line bg-cream p-4 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-stone">{t('studio.floorMaterial')}</span>
                  <span>{materialLabel(room.floorMaterial, fa)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-stone">{fa ? 'دیوار' : 'Walls'}</span>
                  <span>{materialLabel(room.wallMaterial, fa)}</span>
                </div>
                {budget && (
                  <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-[12px]">
                    <span>{t('studio.budget')}</span>
                    <span>{formatPrice(budget.total, fa)}</span>
                  </div>
                )}
              </div>

              <p className="mt-4 text-[10px] leading-relaxed text-stone">
                {fa
                  ? 'این نما فقط خواندنی است. برای ویرایش، پروژه را در استودیو باز کنید.'
                  : 'This view is read-only. Open the project in the studio to edit it.'}
              </p>
              <ButtonLink to="/new-project" variant="ghost" className="mt-3 w-full">
                {fa ? 'طراحی خانه خودم' : 'Design my own home'}
              </ButtonLink>
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
          {parseList<string>(JSON.stringify(project.rooms.map((r) => r.name))).map((name) => (
            <span key={name} className="chip">
              {name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
