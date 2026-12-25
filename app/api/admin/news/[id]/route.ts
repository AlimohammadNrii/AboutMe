import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { parseNewsInput } from '@/lib/adminInput';
import { deleteNews, updateNews } from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  if (!(await isAdminRequest())) return unauthorized();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return NextResponse.json({ error: 'شناسه نامعتبر است.' }, { status: 400 });

  const parsed = parseNewsInput(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const item = await updateNews(numericId, parsed.data);
    if (!item) return NextResponse.json({ error: 'مقاله پیدا نشد.' }, { status: 404 });
    return NextResponse.json({ item });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === '23505') {
      return NextResponse.json({ error: 'مقاله دیگری با همین نشانی (اسلاگ) وجود دارد.' }, { status: 409 });
    }
    console.error('update news error', error);
    return NextResponse.json({ error: 'ذخیره تغییرات ناموفق بود.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  if (!(await isAdminRequest())) return unauthorized();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return NextResponse.json({ error: 'شناسه نامعتبر است.' }, { status: 400 });

  try {
    const removed = await deleteNews(numericId);
    if (!removed) return NextResponse.json({ error: 'مقاله پیدا نشد.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('delete news error', error);
    return NextResponse.json({ error: 'حذف مقاله ناموفق بود.' }, { status: 500 });
  }
}
