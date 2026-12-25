import { NextResponse } from 'next/server';
import { createMessage } from '@/lib/db';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    if (rateLimited(ip)) {
      return NextResponse.json({ error: 'تعداد درخواست‌ها زیاد است. لطفاً کمی بعد دوباره تلاش کنید.' }, { status: 429 });
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body?.body === 'string' ? body.body.trim() : '';

    if (name.length < 2) {
      return NextResponse.json({ error: 'نام و نام خانوادگی را کامل وارد کنید.' }, { status: 400 });
    }
    if (!/^[0-9\u06F0-\u06F9+\-\s()]{7,}$/.test(phone)) {
      return NextResponse.json({ error: 'شماره تماس معتبر نیست.' }, { status: 400 });
    }
    if (name.length > 200 || phone.length > 40 || subject.length > 300 || message.length > 5000) {
      return NextResponse.json({ error: 'طول اطلاعات واردشده بیش از حد مجاز است.' }, { status: 400 });
    }

    const saved = await createMessage({ name, phone, subject, body: message });
    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (error) {
    console.error('contact form error', error);
    return NextResponse.json({ error: 'خطایی در سرور رخ داد.' }, { status: 500 });
  }
}
