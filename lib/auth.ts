// Simple single-user login for the tracker.
// TRACKER_PASSWORD is Lucy's password; AUTH_SECRET signs the session cookie.
// Both are set in Netlify's environment variables. Works in Edge middleware
// and Node routes (Web Crypto only).

export const SESSION_COOKIE = 'lsh_tracker_session';
export const SESSION_DAYS = 90;

const enc = new TextEncoder();

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function getSecret(): string | null {
  const secret = process.env.AUTH_SECRET;
  return secret && secret.length >= 16 ? secret : null;
}

export function authConfigured(): boolean {
  return !!process.env.TRACKER_PASSWORD && !!getSecret();
}

export async function checkPassword(password: string): Promise<boolean> {
  const expected = process.env.TRACKER_PASSWORD;
  const secret = getSecret();
  if (!expected || !secret || !password) return false;
  // Compare HMACs so the comparison is constant-length.
  const [a, b] = await Promise.all([hmac(secret, password), hmac(secret, expected)]);
  return safeEqual(a, b);
}

// Token = "<expiry ms>.<signature>". Changing AUTH_SECRET or TRACKER_PASSWORD
// logs every device out.
export async function createSessionToken(): Promise<string> {
  const secret = getSecret()!;
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const sig = await hmac(secret, `${expires}.${process.env.TRACKER_PASSWORD}`);
  return `${expires}.${sig}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  const secret = getSecret();
  if (!token || !secret || !process.env.TRACKER_PASSWORD) return false;
  const [expiresStr, sig] = token.split('.');
  const expires = Number(expiresStr);
  if (!expires || !sig || expires < Date.now()) return false;
  const expected = await hmac(secret, `${expires}.${process.env.TRACKER_PASSWORD}`);
  return safeEqual(sig, expected);
}
