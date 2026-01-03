// lib/api/response.ts
import { NextResponse } from 'next/server';

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

/**
 * Success response
 */
export function successResponse<T>(
    data: T,
    message?: string,
    status: number = 200
): NextResponse<ApiResponse<T>> {
    return NextResponse.json(
        {
            success: true,
            data,
            message,
        },
        { status }
    );
}

/**
 * Success response with pagination
 */
export function paginatedResponse<T>(
    data: T[],
    page: number,
    limit: number,
    total: number,
    message?: string
): NextResponse<ApiResponse<T[]>> {
    return NextResponse.json(
        {
            success: true,
            data,
            message,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        },
        { status: 200 }
    );
}

/**
 * Error response
 */
export function errorResponse(
    error: string,
    status: number = 500
): NextResponse<ApiResponse> {
    return NextResponse.json(
        {
            success: false,
            error,
        },
        { status }
    );
}

/**
 * Not found response
 */
export function notFoundResponse(
    resource: string = 'Resource'
): NextResponse<ApiResponse> {
    return errorResponse(`${resource} not found`, 404);
}

/**
 * Unauthorized response
 */
export function unauthorizedResponse(
    message: string = 'Unauthorized'
): NextResponse<ApiResponse> {
    return errorResponse(message, 401);
}

/**
 * Validation error response
 */
export function validationErrorResponse(
    errors: Record<string, string>
): NextResponse<ApiResponse> {
    return NextResponse.json(
        {
            success: false,
            error: 'Validation failed',
            data: errors,
        },
        { status: 400 }
    );
}