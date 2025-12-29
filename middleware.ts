// middleware.ts (root level)
import { el } from 'date-fns/locale';
import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const isAuth = !!token;
        const isAuthPage = req.nextUrl.pathname.startsWith('/login') ||
            req.nextUrl.pathname.startsWith('/register');

        // If user is authenticated and trying to access auth pages, redirect to dashboard
        if (isAuthPage && isAuth) {
            return NextResponse.redirect(new URL('/dashboard', req.url));
        }

        // If user is not authenticated and trying to access protected pages
        if (!isAuthPage && !isAuth) {
            let from = req.nextUrl.pathname;
            if (req.nextUrl.search) {
                from += req.nextUrl.search;
            }

            return NextResponse.redirect(
                new URL(`/login?from=${encodeURIComponent(from)}`, req.url)
            );
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ token }) => true, // We handle authorization in the middleware function
        },
    }
);

// Specify which routes should use this middleware
export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - api/auth (authentication endpoints)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */
        '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
        '/dashboard/:path*',
        '/flashcards/:path*',
        '/translate/:path*',
        '/stats/:path*',
    ],
};




