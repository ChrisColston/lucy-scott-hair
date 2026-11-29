import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';

// Everything under /tracker and the data APIs needs Lucy's login.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // The login page itself, and static PWA files, stay public.
  if (
    pathname === '/tracker/login' ||
    pathname === '/tracker/sw.js' ||
    pathname === '/tracker/manifest.json'
  ) {
    return NextResponse.next();
  }

  const ok = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (ok) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  const url = req.nextUrl.clone();
  url.pathname = '/tracker/login';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/tracker', '/tracker/:path*', '/api/entries', '/api/entries/:path*', '/api/test-db'],
};
