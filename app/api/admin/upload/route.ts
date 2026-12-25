import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/adminGuard';
import { IMAGE_TYPES, MAX_UPLOAD_BYTES, uploadDir } from '@/lib/uploads';

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return unauthorized();

  try {
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'فایلی ارسال نشده است.' }, { status: 400 });
    }

    const extension = IMAGE_TYPES[file.type];
    if (!extension) {
      return NextResponse.json({ error: 'فقط تصاویر JPG، PNG، WebP، AVIF یا GIF مجاز هستند.' }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'حجم تصویر نباید بیشتر از ۸ مگابایت باشد.' }, { status: 413 });
    }

    const directory = uploadDir();
    await mkdir(directory, { recursive: true });
    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${extension}`;
    await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));

    return NextResponse.json({ url: `/media/${filename}` }, { status: 201 });
  } catch (error) {
    console.error('upload error', error);
    return NextResponse.json({ error: 'آپلود تصویر ناموفق بود.' }, { status: 500 });
  }
}
