import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { parseServiceInput } from '@/lib/adminInput';
import { createService } from '@/lib/db';

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return unauthorized();

  const parsed = parseServiceInput(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const service = await createService(parsed.data);
    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error('create service error', error);
    return NextResponse.json({ error: 'ایجاد خدمت ناموفق بود.' }, { status: 500 });
  }
}
