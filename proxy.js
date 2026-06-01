import { NextResponse } from 'next/server';

export function proxy(request) {
  const url = request.nextUrl;

  // Protect all API endpoints except static asset delivery (/api/uploads)
  if (url.pathname.startsWith('/api') && !url.pathname.startsWith('/api/uploads')) {
    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');

    const allowedOrigins = [
      'https://magnetclubandrestro.com',
      'https://www.magnetclubandrestro.com',
      'http://localhost:3000',
      'http://localhost:8000',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:8000',
    ];

    let isAllowed = false;

    // 1. Check origin header
    if (origin) {
      if (allowedOrigins.some(allowed => origin === allowed || origin.startsWith(allowed))) {
        isAllowed = true;
      }
    }

    // 2. Check referer header (fallback for standard browser fetches)
    if (!isAllowed && referer) {
      if (allowedOrigins.some(allowed => referer.startsWith(allowed))) {
        isAllowed = true;
      }
    }

    // 3. Block access if origin/referer does not match
    if (!isAllowed) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Access Denied: Unauthorized request origin.' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: '/api/:path*',
};
