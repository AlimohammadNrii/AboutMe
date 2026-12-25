import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { deleteMessage, setMessageRead } from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  if (!(await isAdminRequest())) return unauthorized();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return NextResponse.json({ error: 'شناسه نامعتبر است.' }, { status: 400 });

  const body = (await request.json().catch(() => null)) as { read?: unknown } | null;

  try {
    const updated = await setMessageRead(numericId, body?.read === undefined ? true : Boolean(body.read));
    if (!updated) return NextResponse.json({ error: 'پیام پیدا نشد.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('update message error', error);
    return NextResponse.json({ error: 'به‌روزرسانی پیام ناموفق بود.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  if (!(await isAdminRequest())) return unauthorized();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return NextResponse.json({ error: 'شناسه نامعتبر است.' }, { status: 400 });

  try {
    const removed = await deleteMessage(numericId);
    if (!removed) return NextResponse.json({ error: 'پیام پیدا نشد.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('delete message error', error);
    return NextResponse.json({ error: 'حذف پیام ناموفق بود.' }, { status: 500 });
  }
}
