import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { parseServiceInput } from '@/lib/adminInput';
import { deleteService, updateService } from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  if (!(await isAdminRequest())) return unauthorized();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return NextResponse.json({ error: 'شناسه نامعتبر است.' }, { status: 400 });

  const parsed = parseServiceInput(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const service = await updateService(numericId, parsed.data);
    if (!service) return NextResponse.json({ error: 'خدمت پیدا نشد.' }, { status: 404 });
    return NextResponse.json({ service });
  } catch (error) {
    console.error('update service error', error);
    return NextResponse.json({ error: 'ذخیره تغییرات ناموفق بود.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  if (!(await isAdminRequest())) return unauthorized();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return NextResponse.json({ error: 'شناسه نامعتبر است.' }, { status: 400 });

  try {
    const removed = await deleteService(numericId);
    if (!removed) return NextResponse.json({ error: 'خدمت پیدا نشد.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('delete service error', error);
    return NextResponse.json({ error: 'حذف خدمت ناموفق بود.' }, { status: 500 });
  }
}
