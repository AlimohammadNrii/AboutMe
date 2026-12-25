import { readFile } from 'node:fs/promises';
import nodePath from 'node:path';
import { NextResponse } from 'next/server';
import { IMAGE_EXTENSIONS, uploadDir } from '@/lib/uploads';

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const name = (segments ?? []).join('/');

  if (!name || name.includes('..') || !/^[\w.-]+$/.test(name)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const extension = name.split('.').pop()?.toLowerCase() ?? '';
  const contentType = IMAGE_EXTENSIONS[extension];
  if (!contentType) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    const data = await readFile(nodePath.join(uploadDir(), name));
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
