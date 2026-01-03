// app/api/progress/route.ts
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { UserProgress } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import {
    successResponse,
    errorResponse,
    paginatedResponse,
} from '@/lib/api/response';
import { parsePaginationParams } from '@/lib/api/validation';

/**
 * GET /api/progress - Get user's learning progress
 */
export async function GET(request: NextRequest) {
    try {
        const authResult = await requireAuth();
        if (authResult instanceof Response) {
            return authResult;
        }

        const session = authResult;
        await connectDB();

        const { searchParams } = new URL(request.url);
        const { page, limit, skip } = parsePaginationParams(searchParams);

        // Build filter
        const filters: any = { userId: session.user.id };

        // Filter by mastery level
        const masteryLevel = searchParams.get('masteryLevel');
        if (masteryLevel && ['new', 'learning', 'mastered'].includes(masteryLevel)) {
            filters.masteryLevel = masteryLevel;
        }

        // Filter by difficulty
        const difficulty = searchParams.get('difficulty');
        if (difficulty && ['easy', 'medium', 'hard'].includes(difficulty)) {
            filters.difficulty = difficulty;
        }

        // Count total
        const total = await UserProgress.countDocuments(filters);

        // Fetch progress with word details
        const progress = await UserProgress.find(filters)
            .sort({ lastReviewed: -1 })
            .skip(skip)
            .limit(limit)
            .populate('wordId', 'italian english difficulty category')
            .select('-__v')
            .lean();

        return paginatedResponse(progress, page, limit, total);
    } catch (error) {
        console.error('GET /api/progress error:', error);
        return errorResponse('Failed to fetch progress');
    }
}