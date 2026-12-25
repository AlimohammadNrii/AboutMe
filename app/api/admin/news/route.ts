import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { parseNewsInput } from '@/lib/adminInput';
import { createNews } from '@/lib/db';

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return unauthorized();

  const parsed = parseNewsInput(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const item = await createNews(parsed.data);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === '23505') {
      return NextResponse.json({ error: 'مقاله‌ای با همین نشانی (اسلاگ) از قبل وجود دارد.' }, { status: 409 });
    }
    console.error('create news error', error);
    return NextResponse.json({ error: 'ایجاد مقاله ناموفق بود.' }, { status: 500 });
  }
}
