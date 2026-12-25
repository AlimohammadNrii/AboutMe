import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { saveContentSection } from '@/lib/db';
import { DEFAULT_CONTENT } from '@/lib/defaults';
import type { ContentKey } from '@/lib/types';

export async function PUT(request: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!(await isAdminRequest())) return unauthorized();

  const { key } = await params;
  if (!(key in DEFAULT_CONTENT)) {
    return NextResponse.json({ error: 'بخش موردنظر وجود ندارد.' }, { status: 400 });
  }

  try {
    const value = await request.json();
    if (value === null || typeof value !== 'object') {
      return NextResponse.json({ error: 'داده نامعتبر است.' }, { status: 400 });
    }
    await saveContentSection(key as ContentKey, value);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('content save error', error);
    return NextResponse.json({ error: 'ذخیره تغییرات ناموفق بود.' }, { status: 500 });
  }
}
