// lib/api/validation.ts
import { z } from 'zod';
import { NextRequest } from 'next/server';

/**
 * Parse and validate request body
 */
export async function validateRequest<T extends z.ZodSchema>(
    request: NextRequest,
    schema: T
): Promise<{ success: true; data: z.infer<T> } | { success: false; errors: Record<string, string> }> {
    try {
        const body = await request.json();
        const result = schema.safeParse(body);

        if (!result.success) {
            const errors: Record<string, string> = {};
            result.error.issues.forEach((issue) => {
                const path = issue.path.join('.');
                errors[path] = issue.message;
            });
            return { success: false, errors };
        }

        return { success: true, data: result.data };
    } catch (error) {
        return {
            success: false,
            errors: { body: 'Invalid JSON body' },
        };
    }
}

/**
 * Parse query parameters with validation
 */
export function parseQueryParams(
    searchParams: URLSearchParams,
    defaults: Record<string, any> = {}
): Record<string, any> {
    const params: Record<string, any> = { ...defaults };

    searchParams.forEach((value, key) => {
        // Try to parse as number
        if (!isNaN(Number(value)) && value !== '') {
            params[key] = Number(value);
        }
        // Try to parse as boolean
        else if (value === 'true' || value === 'false') {
            params[key] = value === 'true';
        }
        // Keep as string
        else {
            params[key] = value;
        }
    });

    return params;
}

/**
 * Pagination parameters
 */
export function parsePaginationParams(searchParams: URLSearchParams) {
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || 20));
    const skip = (page - 1) * limit;

    return { page, limit, skip };
}

/**
 * Common validation schemas
 */
export const commonSchemas = {
    objectId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
    pagination: z.object({
        page: z.number().int().positive().default(1),
        limit: z.number().int().positive().max(100).default(20),
    }),
};