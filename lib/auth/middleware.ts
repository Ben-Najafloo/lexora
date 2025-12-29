// lib/auth/middleware.ts
import { getServerSession } from 'next-auth';
import { authOptions } from './auth-options';
import { NextResponse } from 'next/server';

/**
 * Get the current session with type safety
 */
export async function getSession() {
    return await getServerSession(authOptions);
}

/**
 * Require authentication for API routes
 * Returns session or throws 401 error
 */
export async function requireAuth() {
    const session = await getSession();

    if (!session || !session.user) {
        return NextResponse.json(
            { error: 'Unauthorized - Please sign in' },
            { status: 401 }
        );
    }

    return session;
}

/**
 * Require admin role for API routes
 */
export async function requireAdmin() {
    const session = await getSession();

    if (!session || !session.user) {
        return NextResponse.json(
            { error: 'Unauthorized - Please sign in' },
            { status: 401 }
        );
    }

    if (session.user.role !== 'admin') {
        return NextResponse.json(
            { error: 'Forbidden - Admin access required' },
            { status: 403 }
        );
    }

    return session;
}

/**
 * Check if user is authenticated (for use in components)
 */
export async function isAuthenticated(): Promise<boolean> {
    const session = await getSession();
    return !!session?.user;
}

/**
 * Check if user is admin (for use in components)
 */
export async function isAdmin(): Promise<boolean> {
    const session = await getSession();
    return session?.user?.role === 'admin';
}