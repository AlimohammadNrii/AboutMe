import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProjectForm from '@/components/admin/ProjectForm';
import { getProjectById } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminEditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numericId = Number(id);
  const project = Number.isInteger(numericId) ? await getProjectById(numericId) : null;
  if (!project) notFound();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>ویرایش پروژه: {project.title}</h1>
          <p>تغییرات پس از ذخیره، بلافاصله در سایت نمایش داده می‌شود.</p>
        </div>
        <Link href="/admin/projects" className="admin-btn">
          بازگشت به فهرست
        </Link>
      </div>

      <ProjectForm project={project} />
    </>
  );
}
