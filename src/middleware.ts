import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

function applySecurityHeaders(response: NextResponse, requestId: string, cspHeader: string, pathname: string) {
  response.headers.set('x-request-id', requestId);
  response.headers.set('Content-Security-Policy', cspHeader);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');

  // Defense-in-depth: keep private/utility routes out of search indexes.
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/subscribe') ||
    pathname === '/offline'
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }
}

export async function middleware(req: NextRequest) {
  const requestId = req.headers.get('x-request-id') || crypto.randomUUID();
  const isProduction = process.env.NODE_ENV === 'production';

  // Content Security Policy. Production drops dev-only eval and Vercel Live allowances.
  const scriptSrc = isProduction
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://vercel.live";
  const styleSrc = isProduction
    ? "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com"
    : "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://vercel.live";
  const imgSrc = isProduction
    ? "img-src 'self' blob: data: https://*.supabase.co"
    : "img-src 'self' blob: data: https://*.supabase.co https://vercel.live https://vercel.com";
  const fontSrc = isProduction
    ? "font-src 'self' https://fonts.gstatic.com"
    : "font-src 'self' https://fonts.gstatic.com https://vercel.live";
  const connectSrc = isProduction
    ? "connect-src 'self' https://*.supabase.co https://qstash.upstash.io https://*.upstash.io"
    : "connect-src 'self' https://*.supabase.co https://qstash.upstash.io https://*.upstash.io https://vercel.live https://*.pusher.com wss://*.pusher.com";
  const frameSrc = isProduction ? "frame-src 'none'" : "frame-src 'self' https://vercel.live";
  const frameAncestors = isProduction ? "frame-ancestors 'self'" : "frame-ancestors 'self' https://vercel.live";

  const cspHeader = `
    default-src 'self';
    ${scriptSrc};
    ${styleSrc};
    ${imgSrc};
    ${fontSrc};
    ${connectSrc};
    ${frameSrc};
    ${frameAncestors};
    form-action 'self';
    base-uri 'self';
    object-src 'none';
    ${isProduction ? "upgrade-insecure-requests;" : ""}
  `.replace(/\s{2,}/g, ' ').trim();

  const response = NextResponse.next({
    request: {
      headers: req.headers,
    },
  });


  const pathname = req.nextUrl.pathname;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  // Restrictive CORS for API routes: allow same-origin (or non-browser requests with no Origin).
  if (pathname.startsWith('/api/')) {
    const origin = req.headers.get('origin');
    const allowedOrigin = req.nextUrl.origin;
    if (origin && origin !== allowedOrigin) {
      return new NextResponse(JSON.stringify({ error: 'CORS origin not allowed' }), {
        status: 403,
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': requestId,
          'X-Content-Type-Options': 'nosniff',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }
    if (req.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 204,
        headers: {
          'x-request-id': requestId,
          'Access-Control-Allow-Origin': allowedOrigin,
          'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Request-Id',
          'Access-Control-Max-Age': '86400',
          'Vary': 'Origin',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }
  }

  // Only invoke Supabase SSR token synchronization if request carries Supabase auth cookies
  // or accesses protected admin/auth paths. This prevents unnecessary Supabase calls on public
  // reader visits and guarantees zero tracking cookies are set on public readers.
  const hasAuthCookies = req.cookies.getAll().some((c) => c.name.startsWith('sb-'));
  const isAdminOrAuthRoute = pathname.startsWith('/admin') || pathname.startsWith('/auth');

  if ((hasAuthCookies || isAdminOrAuthRoute) && supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookieOptions: {
        path: '/',
        sameSite: 'lax',
        secure: isProduction,
        httpOnly: true,
      },
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            req.cookies.set(name, value);
            response.cookies.set(name, value, {
              ...options,
              path: '/',
              sameSite: 'lax',
              secure: isProduction,
              httpOnly: true,
            });
          });
        },
      },
    });

    // Refresh user session if token needs refreshing
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Route protection: /admin (except /admin/login) requires authenticated user
    const isProtectedAdminRoute = pathname.startsWith('/admin') && !pathname.startsWith('/admin/login');
    if (isProtectedAdminRoute && !user) {
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = '/admin/login';
      redirectUrl.searchParams.set('next', pathname);
      const redirectResponse = NextResponse.redirect(redirectUrl);
      response.cookies.getAll().forEach((c) => {
        redirectResponse.cookies.set(c);
      });
      applySecurityHeaders(redirectResponse, requestId, cspHeader, pathname);
      return redirectResponse;
    }
  }

  applySecurityHeaders(response, requestId, cspHeader, pathname);
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - static media files (svg, png, jpg, jpeg, gif, webp)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

