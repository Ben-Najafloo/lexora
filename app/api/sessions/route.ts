// app/api/sessions/route.ts
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { StudySession } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import { successResponse, errorResponse } from '@/lib/api/response';

/**
 * POST /api/sessions - Start a new study session
 */
export async function POST(request: NextRequest) {
    try {
        const authResult = await requireAuth();
        if (authResult instanceof Response) {
            return authResult;
        }

        const session = authResult;
        await connectDB();

        const body = await request.json();
        const { mode } = body;

        if (!['flashcard', 'translation', 'quiz'].includes(mode)) {
            return errorResponse('Invalid mode', 400);
        }

        const studySession = await StudySession.create({
            userId: session.user.id,
            mode,
            startTime: new Date(),
            wordsReviewed: [],
            performance: {
                correct: 0,
                incorrect: 0,
                skipped: 0,
            },
            totalTimeSpent: 0,
            isCompleted: false,
        });

        return successResponse(studySession, 'Session started', 201);
    } catch (error) {
        console.error('POST /api/sessions error:', error);
        return errorResponse('Failed to start session');
    }
}

/**
 * GET /api/sessions - Get user's study sessions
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
        const limit = Math.min(50, Number(searchParams.get('limit')) || 10);

        const sessions = await StudySession.find({
            userId: session.user.id,
            isCompleted: true,
        })
            .sort({ startTime: -1 })
            .limit(limit)
            .select('-__v')
            .lean();

        return successResponse(sessions);
    } catch (error) {
        console.error('GET /api/sessions error:', error);
        return errorResponse('Failed to fetch sessions');
    }
}