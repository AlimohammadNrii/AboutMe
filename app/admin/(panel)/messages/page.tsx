import MessagesAdmin from '@/components/admin/MessagesAdmin';
import { listMessages } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const messages = await listMessages();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>پیام‌ها و درخواست‌های مشاوره</h1>
          <p>درخواست‌هایی که از فرم تماس سایت ارسال شده‌اند.</p>
        </div>
      </div>

      <div className="admin-panel">
        <MessagesAdmin initial={messages} />
      </div>
    </>
  );
}
