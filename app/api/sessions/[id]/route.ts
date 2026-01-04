// app/api/sessions/[id]/route.ts
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { StudySession } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import {
    successResponse,
    errorResponse,
    notFoundResponse,
} from '@/lib/api/response';
import { Types } from 'mongoose';

interface RouteParams {
    params: {
        id: string;
    };
}

/**
 * PUT /api/sessions/[id] - Update/end study session
 */
export async function PUT(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        const authResult = await requireAuth();
        if (authResult instanceof Response) {
            return authResult;
        }

        const session = authResult;
        await connectDB();

        if (!Types.ObjectId.isValid(params.id)) {
            return errorResponse('Invalid session ID', 400);
        }

        const body = await request.json();
        const { performance, totalTimeSpent, isCompleted, wordsReviewed } = body;

        const studySession = await StudySession.findOne({
            _id: params.id,
            userId: session.user.id,
        });

        if (!studySession) {
            return notFoundResponse('Session');
        }

        // Update session
        if (performance) {
            studySession.performance = performance;
        }

        if (totalTimeSpent !== undefined) {
            studySession.totalTimeSpent = totalTimeSpent;
        }

        if (isCompleted !== undefined) {
            studySession.isCompleted = isCompleted;
            studySession.endTime = new Date();
        }

        if (wordsReviewed) {
            studySession.wordsReviewed = wordsReviewed;
        }

        await studySession.save();

        return successResponse(studySession, 'Session updated');
    } catch (error) {
        console.error('PUT /api/sessions/[id] error:', error);
        return errorResponse('Failed to update session');
    }
}