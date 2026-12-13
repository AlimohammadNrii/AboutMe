import { Link } from 'react-router-dom';
import { ArrowRight, Heart, LayoutGrid, MessageSquare, Ruler } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../lib/auth';
import { useFetch } from '../../lib/useFetch';
import {
  ButtonLink,
  EmptyState,
  SectionHeading,
  Spinner,
  StatusPill,
  cx,
} from '../../components/ui/primitives';
import { formatArea, relativeTime } from '../../lib/format';
import { MiniPlan } from '../../studio/MiniPlan';
import { styleLabel } from '../../data/rooms';
import type { ConsultationDto, Placement, Project, Room } from '../../lib/types';

type ProjectsResponse = { projects: (Project & { _count?: { rooms: number; placements: number } })[] };
type FavoritesResponse = { favorites: { id: string; productId: string }[] };
type ConsultationsResponse = { items: ConsultationDto[] };
type NotificationsResponse = { items: { id: string; title: string; body: string; read: boolean; createdAt: string }[] };

export default function Overview() {
  const { t, fa } = useI18n();
  const { user } = useAuth();
  const projectsQuery = useFetch<ProjectsResponse>('/projects');
  const favoritesQuery = useFetch<FavoritesResponse>('/favorites');
  const consultationsQuery = useFetch<ConsultationsResponse>('/consultations');
  const notificationsQuery = useFetch<NotificationsResponse>('/auth/notifications');

  const projects = projectsQuery.data?.projects ?? [];
  const favorites = favoritesQuery.data?.favorites ?? [];
  const consultations = consultationsQuery.data?.items ?? [];
  const notifications = notificationsQuery.data?.items ?? [];

  const totalRooms = projects.reduce((sum, project) => sum + (project._count?.rooms ?? 0), 0);
  const recent = [...projects].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 3);

  const stats = [
    { icon: <LayoutGrid size={15} />, value: projects.length, label: fa ? 'پروژه‌ها' : 'Projects' },
    { icon: <Ruler size={15} />, value: totalRooms, label: fa ? 'اتاق‌ها' : 'Rooms' },
    { icon: <Heart size={15} />, value: favorites.length, label: fa ? 'علاقه‌مندی‌ها' : 'Favourites' },
    { icon: <MessageSquare size={15} />, value: consultations.length, label: fa ? 'مشاوره‌ها' : 'Consultations' },
  ];

  return (
    <div className="space-y-14">
      <section>
        <p className="eyebrow">{t('dash.welcome')}</p>
        <h2 className="display mt-3 text-3xl lg:text-4xl">
          {fa ? (
            <>
              خوش آمدید، <span className="text-charcoal/45">{user?.name}</span>
            </>
          ) : (
            <>
              Welcome back, <span className="text-charcoal/45">{user?.name}</span>
            </>
          )}
        </h2>
        <p className="lede mt-4 max-w-xl">
          {fa
            ? 'آخرین وضعیت پروژه‌های طراحی، درخواست‌ها و اعلان‌های استودیو را این‌جا ببینید.'
            : 'Here is the current state of your designs, your requests and the studio feed.'}
        </p>
      </section>

      <section className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-4 bg-cream p-6">
            <span className="flex h-8 w-8 items-center justify-center border border-line text-brass">{stat.icon}</span>
            <div>
              <p className="display text-3xl">{fa ? new Intl.NumberFormat('fa-IR').format(stat.value) : stat.value}</p>
              <p className="eyebrow mt-2">{stat.label}</p>
            </div>
          </div>
        ))}
      </section>

      <section>
        <SectionHeading
          eyebrow={fa ? 'ادامه طراحی' : 'Keep designing'}
          title={fa ? 'پروژه‌های اخیر' : 'Recently updated projects'}
          action={
            <Link
              to="/dashboard/projects"
              className="link-underline text-[11px] uppercase tracking-[0.14em] text-stone hover:text-charcoal"
            >
              {t('common.viewAll')}
            </Link>
          }
        />
        <div className="mt-8">
          {projectsQuery.loading && !projects.length ? (
            <Spinner label={t('common.loading')} />
          ) : recent.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {recent.map((project) => (
                <ProjectThumb key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={fa ? 'هنوز پروژه‌ای ندارید' : 'No projects yet'}
              body={t('dash.noProjects')}
              action={<ButtonLink to="/new-project" className="mt-2">{t('dash.newProject')}</ButtonLink>}
            />
          )}
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <SectionHeading eyebrow={t('dash.notifications')} title={fa ? 'اعلان‌های استودیو' : 'Studio feed'} />
          <div className="mt-8 space-y-px border border-line bg-line">
            {notificationsQuery.loading && !notifications.length ? (
              <div className="bg-cream p-6">
                <Spinner label={t('common.loading')} />
              </div>
            ) : notifications.length ? (
              notifications.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-start gap-4 bg-cream p-5">
                  <span
                    className={cx(
                      'mt-1.5 h-1.5 w-1.5 shrink-0',
                      item.read ? 'bg-line' : 'bg-brass',
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-charcoal">{item.title}</p>
                    <p className="mt-1 text-[12px] text-stone">{item.body}</p>
                  </div>
                  <p className="shrink-0 text-[11px] text-stone">{relativeTime(item.createdAt, fa)}</p>
                </div>
              ))
            ) : (
              <div className="bg-cream p-8">
                <p className="text-[13px] text-stone">
                  {fa ? 'اعلانی ندارید — استودیو هر تغییری را به شما خبر می‌دهد.' : 'Nothing here yet — the studio keeps you posted.'}
                </p>
              </div>
            )}
          </div>
        </div>

        <aside className="flex flex-col justify-between border border-charcoal bg-charcoal p-8 text-ivory">
          <div>
            <p className="eyebrow text-ivory/60">{fa ? 'طراحی را شروع کنید' : 'Start designing'}</p>
            <p className="display mt-4 text-2xl leading-snug">
              {fa ? 'یک اتاق اندازه بگیرید و همین حالا طراحی را شروع کنید.' : 'Measure one room and start laying it out today.'}
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-ivory/70">
              {fa
                ? 'پلان دوبعدی، سه‌بعدی زنده، بودجه واقعی از کاتالوگ و گزارش قابل خروجی.'
                : 'A true 2D plan, live 3D, a real budget from the catalogue and an exportable report.'}
            </p>
          </div>
          <ButtonLink to="/new-project" variant="brass" className="mt-8 self-start">
            {t('dash.newProject')}
            <ArrowRight size={14} className="rtl:rotate-180" />
          </ButtonLink>
        </aside>
      </section>
    </div>
  );
}

function ProjectThumb({ project }: { project: Project }) {
  const { t, fa } = useI18n();
  const rooms = (project.rooms ?? []) as Room[];
  const placements = (project.placements ?? []) as Placement[];
  const room = rooms[0];
  const roomPlacements = room ? placements.filter((placement) => placement.roomId === room.id) : [];

  return (
    <div className="border border-line bg-cream transition-colors hover:border-charcoal/30">
      <Link to={`/studio/${project.id}`} className="block border-b border-line bg-ivory p-4">
        {room ? (
          <MiniPlan room={room} placements={roomPlacements} className="h-48 w-full" />
        ) : (
          <div className="flex h-48 w-full items-center justify-center border border-dashed border-line">
            <p className="eyebrow">{styleLabel(project.style, fa)}</p>
          </div>
        )}
      </Link>
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow truncate">{styleLabel(project.style, fa)}</p>
            <h3 className="display mt-2 truncate text-xl">
              <Link to={`/studio/${project.id}`} className="transition-colors hover:text-brass">
                {project.name}
              </Link>
            </h3>
          </div>
          <StatusPill status={project.status} label={t(`status.${project.status}`)} />
        </div>
        <p className="mt-3 text-[12px] text-stone">
          {project._count?.rooms ?? 0} {t('dash.rooms')} · {formatArea(project.totalArea, fa)} · {t('dash.updated')}{' '}
          {relativeTime(project.updatedAt, fa)}
        </p>
        <div className="mt-5 flex items-center gap-5">
          <Link to={`/studio/${project.id}`} className="link-underline text-[11px] uppercase tracking-[0.14em]">
            {t('dash.continueEditing')}
          </Link>
          <Link
            to={`/studio/${project.id}/report`}
            className="text-[11px] uppercase tracking-[0.14em] text-stone transition-colors hover:text-charcoal"
          >
            {t('dash.report')}
          </Link>
        </div>
      </div>
    </div>
  );
}
