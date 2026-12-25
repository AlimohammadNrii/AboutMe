import Link from 'next/link';
import ProjectsTable from '@/components/admin/ProjectsTable';
import { listProjects } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const projects = await listProjects({ includeUnpublished: true });

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>پروژه‌ها</h1>
          <p>افزودن، ویرایش و حذف پروژه‌ها و مدیریت پروژه شاخص.</p>
        </div>
        <Link href="/admin/projects/new" className="admin-btn admin-btn--dark">
          + افزودن پروژه
        </Link>
      </div>

      <div className="admin-panel">
        <ProjectsTable initial={projects} />
      </div>
    </>
  );
}
