import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StickyNote } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { patch } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import type { Project } from '../../lib/types';
import { Button, EmptyState, Field, Modal, SectionHeading, Select, Spinner, StatusPill, Textarea } from '../../components/ui/primitives';

type AdminProject = Project & {
  user: { name: string; email: string };
  _count: { rooms: number; placements: number };
};

type ProjectsData = { projects: AdminProject[] };
type TeamData = { team: { id: string; name: string; email: string; role: string }[] };

const STATUSES = ['DRAFT', 'IN_REVIEW', 'IN_PROGRESS', 'COMPLETED'] as const;

const STATUS_LABEL: Record<string, [string, string]> = {
  DRAFT: ['Draft', 'پیش‌نویس'],
  IN_REVIEW: ['In review', 'در بررسی'],
  IN_PROGRESS: ['In progress', 'در حال انجام'],
  COMPLETED: ['Completed', 'تکمیل شده'],
};

export default function AdminProjects() {
  const { fa } = useI18n();
  const { data, loading, error, reload } = useFetch<ProjectsData>('/admin/projects');
  const { data: teamData } = useFetch<TeamData>('/admin/team');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [notesFor, setNotesFor] = useState<AdminProject | null>(null);
  const [notes, setNotes] = useState('');
  const [notesSaving, setNotesSaving] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);

  const team = teamData?.team ?? [];

  const updateProject = async (id: string, body: Record<string, unknown>) => {
    setSavingId(id);
    setRowError(null);
    try {
      await patch(`/admin/projects/${id}`, body);
      await reload();
    } catch {
      setRowError(fa ? 'ذخیره با خطا مواجه شد. وضعیت احتمالاً نامعتبر است.' : 'Could not save. The status may be invalid.');
    } finally {
      setSavingId(null);
    }
  };

  const openNotes = (project: AdminProject) => {
    setNotesFor(project);
    setNotes(project.notes ?? '');
    setNotesError(null);
  };

  const saveNotes = async () => {
    if (!notesFor) return;
    setNotesSaving(true);
    setNotesError(null);
    try {
      await patch(`/admin/projects/${notesFor.id}`, { notes });
      await reload();
      setNotesFor(null);
    } catch {
      setNotesError(fa ? 'ذخیرهٔ یادداشت با خطا مواجه شد.' : 'Could not save the notes.');
    } finally {
      setNotesSaving(false);
    }
  };

  const projects = data?.projects ?? [];

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow={fa ? 'مدیریت استودیو' : 'Studio admin'}
        title={fa ? 'پروژه‌ها' : 'Projects'}
        body={
          fa
            ? 'همهٔ پروژه‌های طراحی، وضعیت و طراح اختصاص‌یافتهٔ هر یک.'
            : 'Every design project with its status and assigned designer.'
        }
      />

      {error && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">
          {fa ? 'خطا در دریافت داده‌ها:' : 'Failed to load data:'} {error}
        </p>
      )}
      {rowError && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">{rowError}</p>
      )}

      {loading && !data ? (
        <div className="mt-12 flex justify-center">
          <Spinner label={fa ? 'در حال بارگذاری…' : 'Loading…'} />
        </div>
      ) : projects.length === 0 ? (
        <div className="mt-12">
          <EmptyState title={fa ? 'پروژه‌ای وجود ندارد' : 'No projects yet'} />
        </div>
      ) : (
        <div className="mt-10 overflow-x-auto border border-line bg-cream">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="px-4 py-3 text-start label">{fa ? 'پروژه' : 'Project'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'مشتری' : 'Client'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'سبک' : 'Style'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'وضعیت' : 'Status'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'طراح' : 'Designer'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'اتاق‌ها' : 'Rooms'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'به‌روزرسانی' : 'Updated'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'اقدامات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b border-line align-top last:border-b-0">
                  <td className="px-4 py-4 font-medium text-charcoal">{project.name}</td>
                  <td className="px-4 py-4 text-charcoal/70">
                    {project.user?.name}
                    <span className="block text-[11px] text-stone">{project.user?.email}</span>
                  </td>
                  <td className="px-4 py-4 text-charcoal/70">{project.style || '—'}</td>
                  <td className="px-4 py-4">
                    <Select
                      value={project.status}
                      disabled={savingId === project.id}
                      onChange={(e) => void updateProject(project.id, { status: e.target.value })}
                      className="w-36"
                      aria-label={fa ? 'وضعیت پروژه' : 'Project status'}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {fa ? STATUS_LABEL[status][1] : STATUS_LABEL[status][0]}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-4 py-4">
                    <Select
                      value={project.designerId ?? ''}
                      disabled={savingId === project.id}
                      onChange={(e) =>
                        void updateProject(project.id, {
                          designerId: e.target.value === '' ? null : e.target.value,
                        })
                      }
                      className="w-40"
                      aria-label={fa ? 'طراح' : 'Designer'}
                    >
                      <option value="">{fa ? 'بدون طراح' : 'Unassigned'}</option>
                      {team.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-4 py-4 text-charcoal/70">{project._count?.rooms ?? 0}</td>
                  <td className="px-4 py-4 text-[12px] text-stone">{formatDateTime(project.updatedAt, fa)}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/studio/${project.id}`}
                        className="text-[11px] uppercase tracking-[0.14em] text-charcoal underline-offset-4 hover:underline"
                      >
                        {fa ? 'استودیو' : 'Studio'}
                      </Link>
                      <span className="text-line">·</span>
                      <Link
                        to={`/studio/${project.id}/report`}
                        className="text-[11px] uppercase tracking-[0.14em] text-charcoal underline-offset-4 hover:underline"
                      >
                        {fa ? 'گزارش' : 'Report'}
                      </Link>
                      <span className="text-line">·</span>
                      <button
                        onClick={() => openNotes(project)}
                        className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-charcoal underline-offset-4 hover:underline"
                      >
                        <StickyNote size={12} strokeWidth={1.5} />
                        {fa ? 'یادداشت' : 'Notes'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 flex items-center gap-3">
        <StatusPill status="DRAFT" label={fa ? 'پیش‌نویس' : 'Draft'} />
        <span className="text-[11px] text-stone">
          {fa ? 'تغییر وضعیت بلافاصله ذخیره می‌شود.' : 'Status changes save immediately.'}
        </span>
      </div>

      <Modal
        open={!!notesFor}
        onClose={() => setNotesFor(null)}
        title={fa ? 'یادداشت‌های پروژه' : 'Project notes'}
      >
        <p className="mb-4 text-[12px] text-stone">{notesFor?.name}</p>
        <Field label={fa ? 'یادداشت داخلی' : 'Internal notes'} hint={fa ? 'فقط برای تیم استودیو قابل مشاهده است.' : 'Visible to the studio team only.'}>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        {notesError && <p className="mt-3 text-[12px] text-red-900">{notesError}</p>}
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="quiet" size="sm" onClick={() => setNotesFor(null)}>
            {fa ? 'انصراف' : 'Cancel'}
          </Button>
          <Button variant="brass" size="sm" disabled={notesSaving} onClick={() => void saveNotes()}>
            {notesSaving ? (fa ? 'در حال ذخیره…' : 'Saving…') : fa ? 'ذخیره' : 'Save notes'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
