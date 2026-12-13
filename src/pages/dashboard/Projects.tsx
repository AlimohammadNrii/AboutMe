import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, Search, Share2 } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { del, patch, post } from '../../lib/api';
import {
  Button,
  ButtonLink,
  EmptyState,
  Field,
  Input,
  Modal,
  Spinner,
  StatusPill,
} from '../../components/ui/primitives';
import { formatArea, relativeTime } from '../../lib/format';
import { PROPERTY_TYPES, styleLabel } from '../../data/rooms';
import type { Project } from '../../lib/types';

type ProjectsResponse = { projects: (Project & { _count?: { rooms: number; placements: number } })[] };

const propertyLabel = (key: string, fa: boolean) => {
  const type = PROPERTY_TYPES.find((item) => item.key === key);
  return type ? (fa ? type.fa : type.en) : key;
};

export default function Projects() {
  const { t, fa } = useI18n();
  const { data, loading, error, reload } = useFetch<ProjectsResponse>('/projects');
  const [query, setQuery] = useState('');
  const [renameTarget, setRenameTarget] = useState<Project | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const projects = data?.projects ?? [];
  const filtered = projects.filter((project) =>
    project.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const run = async (id: string, work: () => Promise<unknown>) => {
    setBusy(id);
    setActionError(null);
    try {
      await work();
      await reload();
    } catch {
      setActionError(fa ? 'اقدام انجام نشد — دوباره تلاش کنید.' : 'That action failed — please try again.');
    } finally {
      setBusy(null);
    }
  };

  const openRename = (project: Project) => {
    setRenameTarget(project);
    setRenameValue(project.name);
  };

  const rename = async () => {
    if (!renameTarget) return;
    const target = renameTarget;
    setRenameTarget(null);
    await run(target.id, () => patch(`/projects/${target.id}`, { name: renameValue }));
  };

  const remove = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    await run(target.id, () => del(`/projects/${target.id}`));
  };

  const toggleShare = (project: Project) =>
    run(project.id, () => patch(`/projects/${project.id}`, { shareEnabled: !project.shareEnabled }));

  const duplicate = (project: Project) => run(project.id, () => post(`/projects/${project.id}/duplicate`));

  const copyShare = async (project: Project) => {
    if (!project.shareToken) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/share/${project.shareToken}`);
      setCopiedId(project.id);
      window.setTimeout(() => setCopiedId((current) => (current === project.id ? null : current)), 2000);
    } catch {
      setActionError(fa ? 'کپی نشد — لینک را دستی انتخاب کنید.' : 'Copy failed — select the link manually.');
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{t('dash.projects')}</p>
          <h2 className="display mt-3 text-3xl">
            {fa ? 'همه پروژه‌ها' : 'All projects'}
            <span className="text-charcoal/40"> ({projects.length})</span>
          </h2>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={14} className="pointer-events-none absolute inset-y-0 start-3 my-auto text-stone" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={fa ? 'جست‌وجوی پروژه‌ها…' : 'Search projects…'}
            className="ps-9"
          />
        </div>
      </div>

      {error && (
        <p className="border border-red-900/20 bg-red-900/5 p-4 text-[12px] text-red-900">
          {fa ? 'بارگذاری پروژه‌ها ناموفق بود.' : 'Could not load your projects.'}{' '}
          <button className="underline" onClick={() => void reload()}>
            {t('common.retry')}
          </button>
        </p>
      )}
      {actionError && <p className="border border-red-900/20 bg-red-900/5 p-4 text-[12px] text-red-900">{actionError}</p>}

      <div>
        {loading && !projects.length ? (
          <Spinner label={t('common.loading')} />
        ) : !projects.length ? (
          <EmptyState
            title={fa ? 'هنوز پروژه‌ای ندارید' : 'No projects yet'}
            body={t('dash.noProjects')}
            action={<ButtonLink to="/new-project" className="mt-2">{t('dash.newProject')}</ButtonLink>}
          />
        ) : !filtered.length ? (
          <EmptyState
            title={fa ? 'پروژه‌ای یافت نشد' : 'No matches'}
            body={fa ? 'با این نام پروژه‌ای پیدا نشد.' : 'No project matches that name.'}
          />
        ) : (
          <div className="grid gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((project) => (
              <article key={project.id} className="flex flex-col gap-5 bg-cream p-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <p className="eyebrow">
                      {propertyLabel(project.propertyType, fa)}
                      {project.city ? ` · ${project.city}` : ''}
                    </p>
                    <StatusPill status={project.status} label={t(`status.${project.status}`)} />
                  </div>
                  <h3 className="display mt-2 text-xl">{project.name}</h3>
                  <p className="mt-2 text-[12px] text-stone">
                    {styleLabel(project.style, fa)} · {formatArea(project.totalArea, fa)} ·{' '}
                    {project._count?.rooms ?? 0} {t('dash.rooms')}
                  </p>
                  <p className="mt-1 text-[12px] text-stone">
                    {t('dash.updated')} {relativeTime(project.updatedAt, fa)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ButtonLink to={`/studio/${project.id}`} size="sm">
                    {t('dash.openStudio')}
                  </ButtonLink>
                  <Link
                    to={`/studio/${project.id}/report`}
                    className="text-[11px] uppercase tracking-[0.14em] text-stone transition-colors hover:text-charcoal"
                  >
                    {t('dash.report')}
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <Button size="sm" variant="quiet" disabled={busy === project.id} onClick={() => void toggleShare(project)}>
                    {project.shareEnabled ? t('dash.shareOn') : fa ? 'اشتراک‌گذاری' : 'Share'}
                  </Button>
                  <Button size="sm" variant="quiet" disabled={busy === project.id} onClick={() => void duplicate(project)}>
                    {t('common.duplicate')}
                  </Button>
                  <Button size="sm" variant="quiet" onClick={() => openRename(project)}>
                    {t('dash.rename')}
                  </Button>
                  <Button size="sm" variant="danger" disabled={busy === project.id} onClick={() => setDeleteTarget(project)}>
                    {t('common.delete')}
                  </Button>
                </div>

                {project.shareEnabled && project.shareToken && (
                  <div className="border border-line bg-ivory p-3">
                    <p className="eyebrow mb-2 flex items-center gap-2">
                      <Share2 size={12} />
                      {t('dash.shareLink')}
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        dir="ltr"
                        readOnly
                        value={`${window.location.origin}/share/${project.shareToken}`}
                        className="w-full border border-line bg-cream px-3 py-2 text-[12px] text-charcoal/80 outline-none"
                      />
                      <Button size="sm" variant="quiet" onClick={() => void copyShare(project)} aria-label={t('common.copy')}>
                        {copiedId === project.id ? <Check size={13} /> : <Copy size={13} />}
                        {copiedId === project.id ? t('common.copied') : t('common.copy')}
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <Modal open={!!renameTarget} onClose={() => setRenameTarget(null)} title={t('dash.rename')}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void rename();
          }}
          className="space-y-5"
        >
          <Field label={t('wizard.projectName')} required>
            <Input required value={renameValue} onChange={(event) => setRenameValue(event.target.value)} autoFocus />
          </Field>
          <div className="flex gap-3">
            <Button type="submit">{t('common.save')}</Button>
            <Button type="button" variant="quiet" onClick={() => setRenameTarget(null)}>
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title={t('common.delete')}>
        <p className="text-[13px] text-charcoal/80">
          {t('dash.deleteConfirm')}
          {deleteTarget ? ` — ${deleteTarget.name}` : ''}
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="danger" onClick={() => void remove()}>
            {t('common.delete')}
          </Button>
          <Button variant="quiet" onClick={() => setDeleteTarget(null)}>
            {t('common.cancel')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
