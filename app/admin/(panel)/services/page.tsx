import ServicesAdmin from '@/components/admin/ServicesAdmin';
import { listServices } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const services = await listServices();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>خدمات</h1>
          <p>خدمات مجموعه را ویرایش کنید یا خدمت جدیدی اضافه کنید.</p>
        </div>
      </div>

      <ServicesAdmin initial={services} />
    </>
  );
}
