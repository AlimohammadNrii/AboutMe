import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, Copy, Layers, MapPin, Ruler, Share2 } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { del, patch, post } from '../../lib/api';
import { Button, ButtonLink, EmptyState, Modal, Spinner, StatusPill } from '../../components/ui/primitives';
import { formatArea, formatDate, formatPrice, relativeTime } from '../../lib/format';
import { MiniPlan } from '../../studio/MiniPlan';
import { roomArea } from '../../studio/placement';
import { estimateProject } from '../../studio/pricing';
import { PROPERTY_TYPES, styleLabel } from '../../data/rooms';
import type { Placement, Project, Room } from '../../lib/types';

type ProjectResponse = { project: Project };
type Version = { id: string; name: string; createdAt: string };

const propertyLabel = (key: string, fa: boolean) => {
  const type = PROPERTY_TYPES.find((item) => item.key === key);
  return type ? (fa ? type.fa : type.en) : key;
};

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, fa } = useI18n();
  const { data, loading, error, reload } = useFetch<ProjectResponse>(id ? `/projects/${id}` : null, [id]);
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const project = data?.project;
  const rooms = (project?.rooms ?? []) as Room[];
  const placements = (project?.placements ?? []) as Placement[];
  const versions = (project?.versions ?? []) as Version[];
  const budget = project ? estimateProject(rooms, placements) : null;

  const run = async (key: string, work: () => Promise<unknown>, after?: () => void) => {
    setBusy(key);
    setActionError(null);
    try {
      await work();
      if (after) after();
      else await reload();
    } catch {
      setActionError(fa ? 'اقدام انجام نشد — دوباره تلاش کنید.' : 'That action failed — please try again.');
    } finally {
      setBusy(null);
    }
  };

  const toggleShare = () => {
    if (!project) return;
    void run('share', () => patch(`/projects/${project.id}`, { shareEnabled: !project.shareEnabled }));
  };

  const copyShare = async () => {
    if (!project?.shareToken) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/share/${project.shareToken}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError(fa ? 'کپی نشد — لینک را دستی انتخاب کنید.' : 'Copy failed — select the link manually.');
    }
  };

  const saveVersion = () => {
    if (!project) return;
    const name = fa
      ? `نسخه ${formatDate(new Date(), fa)}`
      : `Version ${formatDate(new Date(), fa)}`;
    void run('version', () =>
      post(`/projects/${project.id}/versions`, { name, rooms, placements }),
    );
  };

  const restoreVersion = (versionId: string) => {
    if (!project) return;
    void run(`restore-${versionId}`, () => post(`/projects/${project.id}/versions/${versionId}/restore`));
  };

  const removeProject = () => {
    if (!project) return;
    setConfirmDelete(false);
    void run('delete', () => del(`/projects/${project.id}`), () => navigate('/dashboard/projects'));
  };

  if (loading && !project) return <Spinner label={t('common.loading')} />;

  if (error || !project) {
    return (
      <EmptyState
        title={fa ? 'پروژه پیدا نشد' : 'Project not found'}
        body={fa ? 'این پروژه حذف شده یا در دسترس نیست.' : 'This project is missing or not accessible.'}
        action={<ButtonLink to="/dashboard/projects" variant="quiet" className="mt-2">{t('common.back')}</ButtonLink>}
      />
    );
  }

  return (
    <div className="space-y-14">
      <header className="border-b border-line pb-8">
        <Link
          to="/dashboard/projects"
          className="text-[11px] uppercase tracking-[0.14em] text-stone transition-colors hover:text-charcoal"
        >
          ← {t('dash.projects')}
        </Link>
        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">
              {propertyLabel(project.propertyType, fa)} · {styleLabel(project.style, fa)}
            </p>
            <h2 className="display mt-3 text-3xl lg:text-4xl">{project.name}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-[12px] text-stone">
              <StatusPill status={project.status} label={t(`status.${project.status}`)} />
              <span className="flex items-center gap-1.5">
                <Ruler size={13} />
                {formatArea(project.totalArea, fa)}
              </span>
              {project.city && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={13} />
                  {project.city}
                  {project.country ? `, ${project.country}` : ''}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Layers size={13} />
                {rooms.length} {t('dash.rooms')}
              </span>
              <span>
                {t('dash.updated')} {relativeTime(project.updatedAt, fa)}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ButtonLink to={`/studio/${project.id}`} size="sm">
              {t('dash.openStudio')}
            </ButtonLink>
            <ButtonLink to={`/studio/${project.id}/report`} size="sm" variant="quiet">
              {t('dash.report')}
            </ButtonLink>
            <Button size="sm" variant="quiet" disabled={busy === 'share'} onClick={toggleShare}>
              {project.shareEnabled ? t('dash.shareOn') : fa ? 'اشتراک‌گذاری' : 'Share'}
            </Button>
            <Button size="sm" variant="quiet" disabled={busy === 'version'} onClick={saveVersion}>
              {t('dash.saveVersion')}
            </Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmDelete(true)}>
              {t('common.delete')}
            </Button>
          </div>
        </div>

        {actionError && <p className="mt-4 border border-red-900/20 bg-red-900/5 p-3 text-[12px] text-red-900">{actionError}</p>}

        {project.shareEnabled && project.shareToken && (
          <div className="mt-5 flex flex-wrap items-center gap-3 border border-line bg-cream p-4">
            <span className="eyebrow flex items-center gap-2">
              <Share2 size={12} />
              {t('dash.shareLink')}
            </span>
            <input
              dir="ltr"
              readOnly
              value={`${window.location.origin}/share/${project.shareToken}`}
              className="w-full max-w-md border border-line bg-ivory px-3 py-2 text-[12px] text-charcoal/80 outline-none sm:w-auto sm:flex-1"
            />
            <Button size="sm" variant="quiet" onClick={() => void copyShare()}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? t('common.copied') : t('common.copy')}
            </Button>
          </div>
        )}
      </header>

      <section>
        <p className="eyebrow">{t('studio.rooms')}</p>
        <h3 className="display mt-3 text-2xl">{fa ? 'اتاق‌های پروژه' : 'Rooms in this project'}</h3>
        <div className="mt-8">
          {rooms.length ? (
            <div className="grid gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3">
              {rooms.map((room) => {
                const roomPlacements = placements.filter((placement) => placement.roomId === room.id);
                return (
                  <article key={room.id} className="bg-cream">
                    <div className="border-b border-line bg-ivory p-4">
                      <MiniPlan room={room} placements={roomPlacements} className="h-48 w-full" />
                    </div>
                    <div className="p-6">
                      <h4 className="display text-lg">{room.name}</h4>
                      <p className="mt-2 text-[12px] text-stone" dir="ltr">
                        {room.width} × {room.depth} × {room.height} m
                      </p>
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-charcoal/70">
                        <span>
                          {t('common.area')}: {formatArea(roomArea(room), fa)}
                        </span>
                        <span>
                          {fa ? 'اجزا' : 'Objects'}: {roomPlacements.length}
                        </span>
                      </p>
                      <Link
                        to={`/studio/${project.id}`}
                        className="link-underline mt-4 text-[11px] uppercase tracking-[0.14em]"
                      >
                        {t('dash.openStudio')}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title={fa ? 'هنوز اتاقی نساخته‌اید' : 'No rooms yet'}
              body={fa ? 'استودیو را باز کنید و نخستین اتاق را رسم کنید.' : 'Open the studio and draw the first room.'}
              action={<ButtonLink to={`/studio/${project.id}`} size="sm" className="mt-2">{t('dash.openStudio')}</ButtonLink>}
            />
          )}
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="eyebrow">{fa ? 'بودجه برآوردی' : 'Estimated budget'}</p>
          <h3 className="display mt-3 text-2xl">{fa ? 'برآورد هزینه هر فضا' : 'Cost per room'}</h3>
          <div className="mt-8 border border-line bg-cream">
            {budget && budget.perRoom.length ? (
              <>
                {budget.perRoom.map((entry) => (
                  <div
                    key={entry.room.id}
                    className="flex items-center justify-between gap-4 border-b border-line px-6 py-4 last:border-b-0"
                  >
                    <p className="min-w-0 truncate text-[13px] text-charcoal">{entry.room.name}</p>
                    <p className="shrink-0 text-[13px] text-charcoal/80" dir="ltr">
                      {formatPrice(entry.total, fa)}
                    </p>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-4 border-t border-charcoal/20 bg-ivory px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.14em]">{t('common.total')}</p>
                  <p className="display text-xl" dir="ltr">
                    {formatPrice(budget.total, fa)}
                  </p>
                </div>
              </>
            ) : (
              <p className="p-6 text-[13px] text-stone">
                {fa ? 'برای برآورد بودجه، نخست اتاقی اضافه کنید.' : 'Add a room to see a budget estimate.'}
              </p>
            )}
          </div>
        </div>

        <div>
          <p className="eyebrow">{t('dash.versions')}</p>
          <h3 className="display mt-3 text-2xl">{fa ? 'نسخه‌ها' : 'Versions'}</h3>
          <div className="mt-8 space-y-px border border-line bg-line">
            {versions.length ? (
              versions.map((version) => (
                <div key={version.id} className="flex items-center justify-between gap-4 bg-cream p-5">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] text-charcoal">{version.name}</p>
                    <p className="mt-1 text-[11px] text-stone">{formatDate(version.createdAt, fa)}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="quiet"
                    disabled={busy === `restore-${version.id}`}
                    onClick={() => restoreVersion(version.id)}
                  >
                    {t('dash.restoreVersion')}
                  </Button>
                </div>
              ))
            ) : (
              <p className="bg-cream p-6 text-[13px] text-stone">
                {fa
                  ? 'نسخه‌ای ذخیره نشده — با «ذخیره نسخه فعلی» وضعیت امروز را نگه دارید.'
                  : 'No saved versions — capture today\u2019s state with “Save current version”.'}
              </p>
            )}
          </div>
          <Button variant="quiet" size="sm" className="mt-4" disabled={busy === 'version'} onClick={saveVersion}>
            {t('dash.saveVersion')}
          </Button>
        </div>
      </section>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title={t('common.delete')}>
        <p className="text-[13px] text-charcoal/80">
          {t('dash.deleteConfirm')}
          {` — ${project.name}`}
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="danger" onClick={removeProject}>
            {t('common.delete')}
          </Button>
          <Button variant="quiet" onClick={() => setConfirmDelete(false)}>
            {t('common.cancel')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
