// app/api/progress/[wordId]/route.ts
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { UserProgress, Word } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import {
    successResponse,
    errorResponse,
    notFoundResponse,
} from '@/lib/api/response';
import { Types } from 'mongoose';

interface RouteParams {
    params: {
        wordId: string;
    };
}

/**
 * GET /api/progress/[wordId] - Get progress for specific word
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

        const session = authResult;
        await connectDB();

        if (!Types.ObjectId.isValid(params.wordId)) {
            return errorResponse('Invalid word ID', 400);
        }

        const progress = await UserProgress.findOne({
            userId: session.user.id,
            wordId: params.wordId,
        })
            .populate('wordId', 'italian english difficulty category')
            .select('-__v')
            .lean();

        if (!progress) {
            return notFoundResponse('Progress');
        }

        return successResponse(progress);
    } catch (error) {
        console.error('GET /api/progress/[wordId] error:', error);
        return errorResponse('Failed to fetch progress');
    }
}

/**
 * PUT /api/progress/[wordId] - Update progress for specific word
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

        if (!Types.ObjectId.isValid(params.wordId)) {
            return errorResponse('Invalid word ID', 400);
        }

        const body = await request.json();
        const { correct, timeSpent } = body;

        if (typeof correct !== 'boolean') {
            return errorResponse('correct field must be a boolean', 400);
        }

        // Verify word exists
        const word = await Word.findById(params.wordId);
        if (!word) {
            return notFoundResponse('Word');
        }

        // Find or create progress
        let progress = await UserProgress.findOne({
            userId: session.user.id,
            wordId: params.wordId,
        });

        const now = new Date();

        if (!progress) {
            // Create new progress entry
            progress = await UserProgress.create({
                userId: session.user.id,
                wordId: params.wordId,
                difficulty: word.difficulty,
                masteryLevel: 'new',
                correctCount: correct ? 1 : 0,
                incorrectCount: correct ? 0 : 1,
                lastReviewed: now,
                nextReviewDate: calculateNextReview(correct, 0),
                streak: correct ? 1 : 0,
                totalTimeSpent: timeSpent || 0,
                reviewHistory: [
                    {
                        date: now,
                        correct,
                        timeSpent: timeSpent || 0,
                    },
                ],
            });
        } else {
            // Update existing progress
            if (correct) {
                progress.correctCount += 1;
                progress.streak += 1;
            } else {
                progress.incorrectCount += 1;
                progress.streak = 0;
            }

            // Update mastery level
            const totalReviews = progress.correctCount + progress.incorrectCount;
            const accuracy = progress.correctCount / totalReviews;

            if (progress.correctCount >= 5 && accuracy >= 0.8) {
                progress.masteryLevel = 'mastered';
            } else if (totalReviews >= 2) {
                progress.masteryLevel = 'learning';
            }

            // Calculate next review date using spaced repetition
            progress.nextReviewDate = calculateNextReview(correct, progress.correctCount);
            progress.lastReviewed = now;
            progress.totalTimeSpent += timeSpent || 0;

            // Add to review history
            progress.reviewHistory.push({
                date: now,
                correct,
                timeSpent: timeSpent || 0,
            });

            // Keep only last 50 reviews
            if (progress.reviewHistory.length > 50) {
                progress.reviewHistory = progress.reviewHistory.slice(-50);
            }

            await progress.save();
        }

        return successResponse(progress, 'Progress updated successfully');
    } catch (error) {
        console.error('PUT /api/progress/[wordId] error:', error);
        return errorResponse('Failed to update progress');
    }
}

/**
 * Calculate next review date using spaced repetition
 */
function calculateNextReview(correct: boolean, correctCount: number): Date {
    const now = new Date();

    if (!correct) {
        // Review again in 10 minutes if incorrect
        return new Date(now.getTime() + 10 * 60 * 1000);
    }

    // Spaced repetition intervals (in days)
    const intervals = [1, 3, 7, 14, 30, 60, 120];
    const intervalIndex = Math.min(correctCount, intervals.length - 1);
    const daysUntilNext = intervals[intervalIndex];

    return new Date(now.getTime() + daysUntilNext * 24 * 60 * 60 * 1000);
}