import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { parseProjectInput } from '@/lib/adminInput';
import { createProject } from '@/lib/db';

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return unauthorized();

  const parsed = parseProjectInput(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const project = await createProject(parsed.data);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === '23505') {
      return NextResponse.json({ error: 'پروژه‌ای با همین نشانی (اسلاگ) از قبل وجود دارد.' }, { status: 409 });
    }
    console.error('create project error', error);
    return NextResponse.json({ error: 'ایجاد پروژه ناموفق بود.' }, { status: 500 });
  }
}
