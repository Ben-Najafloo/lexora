// app/api/progress/due/route.ts
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { UserProgress } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import { successResponse, errorResponse } from '@/lib/api/response';

/**
 * GET /api/progress/due - Get words due for review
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
        const limit = Math.min(50, Number(searchParams.get('limit')) || 20);

        // Find words due for review (nextReviewDate <= now)
        const now = new Date();
        const dueWords = await UserProgress.find({
            userId: session.user.id,
            nextReviewDate: { $lte: now },
            masteryLevel: { $ne: 'mastered' }, // Exclude mastered words
        })
            .sort({ nextReviewDate: 1 }) // Oldest due first
            .limit(limit)
            .populate('wordId', 'italian english difficulty category exampleSentence_IT exampleSentence_EN')
            .select('-__v')
            .lean();

        return successResponse({
            words: dueWords,
            count: dueWords.length,
        });
    } catch (error) {
        console.error('GET /api/progress/due error:', error);
        return errorResponse('Failed to fetch due words');
    }
}