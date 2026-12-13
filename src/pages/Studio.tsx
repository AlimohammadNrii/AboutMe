import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useFetch } from '../lib/useFetch';
import { useStudio } from '../studio/store';
import { put, patch } from '../lib/api';
import { Plan2D } from '../studio/Plan2D';
import { Scene3D } from '../studio/Scene3D';
import { Inspector } from '../studio/Inspector';
import { TopBar, LeftRail, BottomBar, ExportModal, type StudioTab } from '../studio/StudioChrome';
import { ButtonLink, Spinner } from '../components/ui/primitives';
import type { Project } from '../lib/types';

export default function Studio() {
  const { id } = useParams();
  const { fa, t } = useI18n();
  const { data, loading, error } = useFetch<{ project: Project }>(id ? `/projects/${id}` : null, [id]);
  const {
    init,
    rooms,
    placements,
    view,
    saveStatus,
    setSaveStatus,
    markSaved,
    activeRoomId,
    addRoom,
  } = useStudio();

  const [project, setProject] = useState<Project | null>(null);
  const [tab, setTab] = useState<StudioTab>('rooms');
  const [railOpen, setRailOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    if (data?.project) {
      init(data.project);
      setProject(data.project);
    }
  }, [data, init]);

  // Autosave: debounce every change into the authoritative state endpoint.
  useEffect(() => {
    if (!project || saveStatus !== 'dirty') return;
    const timer = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        const res = await put<{ savedAt: string }>(`/projects/${project.id}/state`, { rooms, placements });
        markSaved(res.savedAt);
      } catch {
        setSaveStatus('error');
      }
    }, 1100);
    return () => clearTimeout(timer);
  }, [rooms, placements, saveStatus, project, markSaved, setSaveStatus]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (useStudio.getState().saveStatus === 'dirty') {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  const updateProject = async (changes: Partial<Project>) => {
    if (!project) return;
    const res = await patch<{ project: Project }>(`/projects/${project.id}`, changes);
    setProject({ ...project, ...res.project });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ivory px-6 text-center">
        <h1 className="display text-3xl">{error === 'AUTH_REQUIRED' ? t('auth.signin.title') : fa ? 'پروژه یافت نشد' : 'Project not found'}</h1>
        <p className="max-w-sm text-[13px] text-stone">
          {error === 'AUTH_REQUIRED'
            ? fa
              ? 'برای باز کردن این پروژه وارد شوید.'
              : 'Sign in to open this project.'
            : fa
              ? 'این پروژه وجود ندارد یا به آن دسترسی ندارید.'
              : 'This project does not exist, or you do not have access to it.'}
        </p>
        <div className="flex gap-2">
          <ButtonLink to={`/login?next=/studio/${id}`}>{t('nav.login')}</ButtonLink>
          <ButtonLink to="/dashboard" variant="ghost">
            {t('nav.dashboard')}
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-ivory">
      <TopBar project={project} onProjectChange={updateProject} onExport={() => setExportOpen(true)} />

      <div className="flex min-h-0 flex-1">
        <LeftRail tab={tab} setTab={setTab} project={project} open={railOpen} setOpen={setRailOpen} />

        <main className="relative min-w-0 flex-1 bg-[#EDE6DA]">
          {rooms.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
              <p className="display text-2xl">{fa ? 'اولین اتاق خود را اضافه کنید' : 'Add your first room'}</p>
              <p className="max-w-sm text-[12px] leading-relaxed text-stone">
                {fa
                  ? 'ابعاد را وارد کنید؛ پلان دوبعدی و صحنه سه‌بعدی هم‌زمان ساخته می‌شوند.'
                  : 'Enter the dimensions — the 2D plan and the 3D scene are built together.'}
              </p>
              <button className="btn btn-primary" onClick={() => addRoom({ name: fa ? 'نشیمن' : 'Living Room', type: 'living' })}>
                <Plus size={14} /> {t('studio.addRoom')}
              </button>
            </div>
          ) : view === '2d' ? (
            <Plan2D />
          ) : (
            <Scene3D />
          )}

          <button
            onClick={() => setInspectorOpen(!inspectorOpen)}
            className="absolute end-0 top-1/2 z-10 flex h-16 w-5 -translate-y-1/2 items-center justify-center border border-e-0 border-line bg-cream text-charcoal/50 hover:text-charcoal"
            title={t('studio.inspector')}
          >
            <ArrowRight size={12} className={inspectorOpen ? '' : 'rotate-180'} />
          </button>
        </main>

        {inspectorOpen && (
          <aside className="w-[272px] shrink-0 border-s border-line bg-cream">
            <Inspector />
          </aside>
        )}
      </div>

      <BottomBar project={project} />
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} project={project} onProjectChange={updateProject} />

      <Link
        to="/dashboard"
        className="sr-only"
      >
        {t('nav.dashboard')}
      </Link>
      {activeRoomId === null && rooms.length > 0 && <span className="hidden" />}
    </div>
  );
}
