/**
 * Minimal, dependency-free admin session auth.
 * Uses Web Crypto (available in Node and Edge runtime) so the same
 * verification works in middleware and in route handlers.
 */

export const SESSION_COOKIE = 'admin_session';
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

const encoder = new TextEncoder();

function base64UrlEncode(data: Uint8Array): string {
  let str = '';
  for (const b of data) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(input: string): Uint8Array<ArrayBuffer> {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const bin = atob(normalized + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is not configured');
  return secret;
}

async function hmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', encoder.encode(getSecret()), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

async function sign(data: string): Promise<string> {
  const key = await hmacKey();
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  return base64UrlEncode(new Uint8Array(sig));
}

export async function createSessionToken(maxAge = SESSION_MAX_AGE): Promise<string> {
  const payload = JSON.stringify({ role: 'admin', exp: Math.floor(Date.now() / 1000) + maxAge });
  const data = base64UrlEncode(encoder.encode(payload));
  const sig = await sign(data);
  return `${data}.${sig}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token || !token.includes('.')) return false;
  const [data, sig] = token.split('.');
  try {
    const key = await hmacKey();
    const valid = await crypto.subtle.verify('HMAC', key, base64UrlDecode(sig), encoder.encode(data));
    if (!valid) return false;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(data))) as { exp?: number };
    return typeof payload.exp === 'number' && payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

async function digest(value: string): Promise<Uint8Array> {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return new Uint8Array(hash);
}

export async function checkAdminPassword(password: string): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !password) return false;
  const [a, b] = await Promise.all([digest(password), digest(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
