// app/api/words/[id]/route.ts
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { Word } from '@/lib/db/models';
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
 * GET /api/words/[id] - Fetch single word
 */
export async function GET(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        const authResult = await requireAuth();
        if (authResult instanceof Response) {
            return authResult;
        }

        await connectDB();

        // Validate ObjectId
        if (!Types.ObjectId.isValid(params.id)) {
            return errorResponse('Invalid word ID', 400);
        }

        const word = await Word.findById(params.id).select('-__v').lean();

        if (!word) {
            return notFoundResponse('Word');
        }

        return successResponse(word);
    } catch (error) {
        console.error('GET /api/words/[id] error:', error);
        return errorResponse('Failed to fetch word');
    }
}

/**
 * PUT /api/words/[id] - Update word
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

        await connectDB();

        if (!Types.ObjectId.isValid(params.id)) {
            return errorResponse('Invalid word ID', 400);
        }

        const body = await request.json();
        const updates: any = {};

        // Only allow certain fields to be updated
        if (body.english) updates.english = body.english.toLowerCase();
        if (body.difficulty) updates.difficulty = body.difficulty;
        if (body.category) updates.category = body.category.toLowerCase();
        if (body.exampleSentence_IT) updates.exampleSentence_IT = body.exampleSentence_IT;
        if (body.exampleSentence_EN) updates.exampleSentence_EN = body.exampleSentence_EN;
        if (body.audioUrl) updates.audioUrl = body.audioUrl;

        updates.updatedAt = new Date();

        const word = await Word.findByIdAndUpdate(
            params.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-__v');

        if (!word) {
            return notFoundResponse('Word');
        }

        return successResponse(word, 'Word updated successfully');
    } catch (error) {
        console.error('PUT /api/words/[id] error:', error);
        return errorResponse('Failed to update word');
    }
}

/**
 * DELETE /api/words/[id] - Soft delete word
 */
export async function DELETE(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        const authResult = await requireAuth();
        if (authResult instanceof Response) {
            return authResult;
        }

        await connectDB();

        if (!Types.ObjectId.isValid(params.id)) {
            return errorResponse('Invalid word ID', 400);
        }

        // Soft delete by setting isActive to false
        const word = await Word.findByIdAndUpdate(
            params.id,
            { $set: { isActive: false, updatedAt: new Date() } },
            { new: true }
        );

        if (!word) {
            return notFoundResponse('Word');
        }

        return successResponse({ id: word._id }, 'Word deleted successfully');
    } catch (error) {
        console.error('DELETE /api/words/[id] error:', error);
        return errorResponse('Failed to delete word');
    }
}