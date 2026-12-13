import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Armchair,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Grid2x2,
  History,
  Lamp,
  Layers,
  LayoutGrid,
  Palette,
  Printer,
  Redo2,
  Share2,
  Sparkles,
  SquareDashed,
  Tv,
  Undo2,
  Eye,
  RotateCcw,
} from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio, type CameraMode } from './store';
import { Button, Modal, cx } from '../components/ui/primitives';
import { patch, post } from '../lib/api';
import { estimateProject } from './pricing';
import { roomArea } from './placement';
import { formatArea, formatDateTime, formatPrice } from '../lib/format';
import { RoomPanel } from './RoomPanel';
import { CatalogPanel } from './CatalogPanel';
import { MaterialPanel } from './MaterialPanel';
import { LightingPanel } from './LightingPanel';
import { OpeningsPanel } from './OpeningsPanel';
import { AssistantPanel } from './AssistantPanel';
import { SummaryPanel } from './SummaryPanel';
import type { Project } from '../lib/types';

export type StudioTab = 'rooms' | 'catalog' | 'electronics' | 'lighting' | 'materials' | 'openings' | 'assistant' | 'summary';

const TABS: { key: StudioTab; icon: typeof Armchair; label: string }[] = [
  { key: 'rooms', icon: SquareDashed, label: 'studio.rooms' },
  { key: 'catalog', icon: Armchair, label: 'studio.catalog' },
  { key: 'electronics', icon: Tv, label: 'studio.electronics' },
  { key: 'lighting', icon: Lamp, label: 'studio.lighting' },
  { key: 'materials', icon: Palette, label: 'studio.materials' },
  { key: 'openings', icon: Grid2x2, label: 'studio.openings' },
  { key: 'assistant', icon: Sparkles, label: 'studio.assistant' },
  { key: 'summary', icon: Layers, label: 'studio.summary' },
];

export function TopBar({
  project,
  onProjectChange,
  onExport,
}: {
  project: Project;
  onProjectChange: (patch: Partial<Project>) => void;
  onExport: () => void;
}) {
  const { fa, t } = useI18n();
  const { saveStatus, undo, redo, past, future, view, setView, savedAt } = useStudio();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);

  useEffect(() => setName(project.name), [project.name]);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-cream px-3">
      <div className="flex min-w-0 items-center gap-2">
        <Link
          to="/dashboard"
          className="flex h-8 w-8 items-center justify-center border border-line text-charcoal/60 transition-colors hover:border-charcoal/40 hover:text-charcoal"
          title={t('nav.dashboard')}
        >
          <ArrowLeft size={14} className="rtl:rotate-180" />
        </Link>
        {editing ? (
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => {
              setEditing(false);
              if (name.trim() && name !== project.name) onProjectChange({ name: name.trim() });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            }}
            className="w-48 border border-line bg-ivory px-2 py-1 text-[12px] focus:border-charcoal/50 focus:outline-none"
          />
        ) : (
          <button onClick={() => setEditing(true)} className="min-w-0 text-start">
            <p className="truncate text-[12px] font-medium">{project.name}</p>
            <p className="text-[9px] uppercase tracking-[0.14em] text-stone">
              {formatDateTime(savedAt ?? project.updatedAt, fa)}
            </p>
          </button>
        )}
        <span
          className={cx(
            'ms-1 flex items-center gap-1 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em]',
            saveStatus === 'saved' && 'text-emerald-800',
            saveStatus === 'saving' && 'text-brass',
            saveStatus === 'dirty' && 'text-stone',
            saveStatus === 'error' && 'text-red-800',
          )}
        >
          {saveStatus === 'saved' ? <Check size={9} /> : <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
          {saveStatus === 'saved'
            ? t('common.saved')
            : saveStatus === 'saving'
              ? t('common.saving')
              : saveStatus === 'error'
                ? t('common.saveFailed')
                : t('common.save')}
        </span>
      </div>

      <div className="hidden items-center gap-1 md:flex">
        <button className="studio-btn" onClick={undo} disabled={!past.length} title={t('studio.undo')}>
          <Undo2 size={13} />
        </button>
        <button className="studio-btn" onClick={redo} disabled={!future.length} title={t('studio.redo')}>
          <Redo2 size={13} />
        </button>
        <div className="mx-2 h-5 w-px bg-line" />
        <div className="flex border border-line">
          {(['2d', '3d'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setView(mode)}
              className={cx(
                'px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] transition-colors',
                view === mode ? 'bg-charcoal text-ivory' : 'text-charcoal/60 hover:bg-sand',
              )}
            >
              {mode === '2d' ? t('studio.plan2d') : t('studio.view3d')}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          className={cx('studio-btn', project.shareEnabled && 'studio-btn-active')}
          onClick={() => onProjectChange({ shareEnabled: !project.shareEnabled } as Partial<Project>)}
          title={t('common.share')}
        >
          <Share2 size={12} />
          <span className="hidden sm:inline">{project.shareEnabled ? t('dash.shareOn') : t('common.share')}</span>
        </button>
        <button className="studio-btn" onClick={onExport}>
          <Download size={12} />
          <span className="hidden sm:inline">{t('studio.export')}</span>
        </button>
      </div>
    </header>
  );
}

export function LeftRail({
  tab,
  setTab,
  project,
  open,
  setOpen,
}: {
  tab: StudioTab;
  setTab: (tab: StudioTab) => void;
  project: Project;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <aside className="flex shrink-0 border-e border-line bg-cream">
      <div className="flex w-[58px] flex-col items-center gap-1 border-e border-line py-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            onClick={() => {
              setTab(item.key);
              setOpen(true);
            }}
            title={t(item.label as never)}
            className={cx(
              'flex w-11 flex-col items-center gap-0.5 py-1.5 text-[8px] uppercase tracking-[0.08em] transition-colors',
              tab === item.key && open ? 'bg-sand/70 text-charcoal' : 'text-charcoal/50 hover:bg-sand/40 hover:text-charcoal',
            )}
          >
            <item.icon size={15} strokeWidth={1.4} />
            <span className="leading-tight">{t(item.label as never)}</span>
          </button>
        ))}
        <button
          onClick={() => setOpen(!open)}
          className="mt-auto flex w-11 items-center justify-center py-2 text-charcoal/50 hover:text-charcoal"
          title={open ? t('nav.close') : t('nav.menu')}
        >
          {open ? <ChevronLeft size={14} className="rtl:rotate-180" /> : <ChevronRight size={14} className="rtl:rotate-180" />}
        </button>
      </div>

      {open && (
        <div className="w-[286px] shrink-0">
          {tab === 'rooms' && <RoomPanel />}
          {tab === 'catalog' && <CatalogPanel />}
          {tab === 'electronics' && <CatalogPanel initialCategory="ELECTRONICS" />}
          {tab === 'lighting' && <LightingPanel />}
          {tab === 'materials' && <MaterialPanel />}
          {tab === 'openings' && <OpeningsPanel />}
          {tab === 'assistant' && <AssistantPanel />}
          {tab === 'summary' && <SummaryPanel project={project} />}
        </div>
      )}
    </aside>
  );
}

const CAMERAS: { key: CameraMode; label: string; icon: typeof Eye }[] = [
  { key: 'perspective', label: 'studio.perspective', icon: Box },
  { key: 'top', label: 'studio.topView', icon: LayoutGrid },
  { key: 'front', label: 'studio.frontView', icon: SquareDashed },
  { key: 'side', label: 'studio.sideView', icon: SquareDashed },
  { key: 'walk', label: 'studio.walkthrough', icon: Eye },
];

export function BottomBar({ project }: { project: Project }) {
  const { fa, t } = useI18n();
  const { rooms, placements, activeRoomId, setActiveRoom, view, camera, setCamera, selected } = useStudio();
  const room = rooms.find((r) => r.id === activeRoomId);
  const budget = estimateProject(rooms, placements);
  const totalArea = rooms.reduce((sum, r) => sum + roomArea(r), 0);

  return (
    <footer className="flex h-11 shrink-0 items-center justify-between gap-3 border-t border-line bg-cream px-3 text-[10px]">
      <div className="flex min-w-0 items-center gap-2">
        <select
          value={activeRoomId ?? ''}
          onChange={(e) => setActiveRoom(e.target.value)}
          className="max-w-[160px] border border-line bg-ivory px-2 py-1 text-[10px] focus:outline-none"
        >
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <span className="hidden items-center gap-1 text-stone sm:flex">
          <Layers size={10} /> {fa ? 'طبقه همکف' : 'Ground floor'}
        </span>
        {view === '3d' && (
          <div className="flex gap-0.5">
            {CAMERAS.map((item) => (
              <button
                key={item.key}
                onClick={() => setCamera(item.key)}
                className={cx(
                  'flex items-center gap-1 border px-1.5 py-1 text-[9px] transition-colors',
                  camera === item.key ? 'border-charcoal bg-charcoal text-ivory' : 'border-line text-charcoal/60 hover:border-charcoal/40',
                )}
                title={t(item.label as never)}
              >
                <item.icon size={10} />
                <span className="hidden lg:inline">{t(item.label as never)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 text-stone">
        {selected.length > 0 && <span className="text-brass">{selected.length} {t('studio.selected')}</span>}
        <span className="hidden sm:inline">{rooms.length} {t('dash.rooms')}</span>
        <span className="hidden sm:inline">{placements.length} {fa ? 'شیء' : 'objects'}</span>
        <span>{formatArea(totalArea, fa)}</span>
        <span className="hidden md:inline">{room ? formatArea(roomArea(room), fa) : ''}</span>
        <span className="border-s border-line ps-3 text-charcoal/70">{formatPrice(budget.total, fa)}</span>
      </div>
    </footer>
  );
}

export function ExportModal({
  open,
  onClose,
  project,
  onProjectChange,
}: {
  open: boolean;
  onClose: () => void;
  project: Project;
  onProjectChange: (patch: Partial<Project>) => void;
}) {
  const { fa, t } = useI18n();
  const { rooms, placements, activeRoomId } = useStudio();
  const [versions, setVersions] = useState<{ id: string; name: string; createdAt: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch(`/api/projects/${project.id}/versions`, { credentials: 'same-origin' })
      .then((res) => res.json())
      .then((data) => setVersions(data.versions ?? []))
      .catch(() => undefined);
  }, [open, project.id]);

  const shareUrl = project.shareToken ? `${window.location.origin}/share/${project.shareToken}` : null;

  return (
    <Modal open={open} onClose={onClose} title={t('studio.export')}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <a
            href={`/studio/${project.id}/report${activeRoomId ? `?room=${activeRoomId}` : ''}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-quiet btn-sm"
          >
            <Printer size={12} /> {t('studio.printReport')}
          </a>
          <button
            className="btn btn-quiet btn-sm"
            onClick={() => {
              const blob = new Blob([JSON.stringify({ project, rooms, placements }, null, 2)], {
                type: 'application/json',
              });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `${project.name.replace(/\s+/g, '-').toLowerCase()}.json`;
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download size={12} /> JSON
          </button>
        </div>

        <div className="border border-line bg-ivory p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium">{t('common.share')}</p>
            <button
              className={cx('studio-btn', project.shareEnabled && 'studio-btn-active')}
              onClick={() => onProjectChange({ shareEnabled: !project.shareEnabled } as Partial<Project>)}
            >
              {project.shareEnabled ? t('dash.shareOn') : t('dash.shareOff')}
            </button>
          </div>
          {project.shareEnabled && shareUrl && (
            <div className="mt-2 flex gap-1">
              <input readOnly value={shareUrl} className="input !py-1.5 !text-[10px]" dir="ltr" />
              <Button
                size="sm"
                variant="quiet"
                onClick={() => {
                  navigator.clipboard?.writeText(shareUrl);
                  setMessage(t('common.copied'));
                }}
              >
                {t('common.copy')}
              </Button>
            </div>
          )}
          <p className="mt-2 text-[10px] text-stone">
            {fa ? 'لینک اشتراک فقط تا زمانی که فعال است کار می‌کند.' : 'The link only works while sharing is enabled.'}
          </p>
        </div>

        <div className="border border-line bg-ivory p-3">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[11px] font-medium">
              <History size={12} /> {t('dash.versions')}
            </p>
            <Button
              size="sm"
              variant="quiet"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const res = await patch<{ version: { id: string; name: string; createdAt: string } }>(
                    `/projects/${project.id}/versions`,
                    { name: `${new Date().toLocaleDateString('en-GB')}`, rooms, placements },
                  );
                  setVersions((prev) => [res.version, ...prev]);
                  setMessage(fa ? 'نسخه ذخیره شد.' : 'Version saved.');
                } catch {
                  setMessage(t('common.error'));
                } finally {
                  setBusy(false);
                }
              }}
            >
              {t('dash.saveVersion')}
            </Button>
          </div>
          <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto thin-scrollbar">
            {versions.map((version) => (
              <li key={version.id} className="flex items-center justify-between gap-2 border-b border-line/60 py-1.5">
                <div className="min-w-0">
                  <p className="truncate text-[10px]">{version.name}</p>
                  <p className="text-[9px] text-stone">{formatDateTime(version.createdAt, fa)}</p>
                </div>
                <button
                  className="studio-btn"
                  onClick={async () => {
                    await post(`/projects/${project.id}/versions/${version.id}/restore`);
                    window.location.reload();
                  }}
                >
                  <RotateCcw size={10} /> {t('dash.restoreVersion')}
                </button>
              </li>
            ))}
            {!versions.length && <li className="py-2 text-[10px] text-stone">{t('common.empty')}</li>}
          </ul>
        </div>
        {message && <p className="text-[11px] text-brass">{message}</p>}
      </div>
    </Modal>
  );
}
