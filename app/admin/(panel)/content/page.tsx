import ContentEditor from '@/components/admin/ContentEditor';
import { getContent } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  const content = await getContent();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>محتوای صفحه اصلی</h1>
          <p>متن‌ها، آمار، گالری، اطلاعات تماس و سایر بخش‌های سایت را از اینجا ویرایش کنید.</p>
        </div>
      </div>

      <ContentEditor initial={content} />
    </>
  );
}
