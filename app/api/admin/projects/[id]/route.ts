import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { parseProjectInput } from '@/lib/adminInput';
import { deleteProject, updateProject } from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  if (!(await isAdminRequest())) return unauthorized();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return NextResponse.json({ error: 'شناسه نامعتبر است.' }, { status: 400 });

  const parsed = parseProjectInput(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const project = await updateProject(numericId, parsed.data);
    if (!project) return NextResponse.json({ error: 'پروژه پیدا نشد.' }, { status: 404 });
    return NextResponse.json({ project });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === '23505') {
      return NextResponse.json({ error: 'پروژه دیگری با همین نشانی (اسلاگ) وجود دارد.' }, { status: 409 });
    }
    console.error('update project error', error);
    return NextResponse.json({ error: 'ذخیره تغییرات ناموفق بود.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  if (!(await isAdminRequest())) return unauthorized();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return NextResponse.json({ error: 'شناسه نامعتبر است.' }, { status: 400 });

  try {
    const removed = await deleteProject(numericId);
    if (!removed) return NextResponse.json({ error: 'پروژه پیدا نشد.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('delete project error', error);
    return NextResponse.json({ error: 'حذف پروژه ناموفق بود.' }, { status: 500 });
  }
}
