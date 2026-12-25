import Link from 'next/link';
import ProjectForm from '@/components/admin/ProjectForm';

export default function AdminNewProjectPage() {
  return (
    <>
      <div className="admin-head">
        <div>
          <h1>افزودن پروژه جدید</h1>
          <p>اطلاعات پروژه، تصاویر و مشخصات آن را وارد کنید.</p>
        </div>
        <Link href="/admin/projects" className="admin-btn">
          بازگشت به فهرست
        </Link>
      </div>

      <ProjectForm />
    </>
  );
}
