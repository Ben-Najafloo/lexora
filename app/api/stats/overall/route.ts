// app/api/stats/overall/route.ts
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { User, UserProgress, StudySession } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import { successResponse, errorResponse } from '@/lib/api/response';

/**
 * GET /api/stats/overall - Get overall user statistics
 */
export async function GET(request: NextRequest) {
    try {
        const authResult = await requireAuth();
        if (authResult instanceof Response) {
            return authResult;
        }

        const session = authResult;
        await connectDB();

        // Fetch user data
        const user = await User.findById(session.user.id).select('stats preferences');
        if (!user) {
            return errorResponse('User not found', 404);
        }

        // Calculate words learned (progress exists)
        const wordsLearned = await UserProgress.countDocuments({
            userId: session.user.id,
        });

        // Calculate mastery breakdown
        const masteryBreakdown = await UserProgress.aggregate([
            { $match: { userId: session.user.id } },
            {
                $group: {
                    _id: '$masteryLevel',
                    count: { $sum: 1 },
                },
            },
        ]);

        const mastery = {
            new: 0,
            learning: 0,
            mastered: 0,
        };

        masteryBreakdown.forEach((item) => {
            mastery[item._id as keyof typeof mastery] = item.count;
        });

        // Calculate accuracy
        const accuracyData = await UserProgress.aggregate([
            { $match: { userId: session.user.id } },
            {
                $group: {
                    _id: null,
                    totalCorrect: { $sum: '$correctCount' },
                    totalIncorrect: { $sum: '$incorrectCount' },
                },
            },
        ]);

        const accuracy =
            accuracyData.length > 0
                ? Math.round(
                    (accuracyData[0].totalCorrect /
                        (accuracyData[0].totalCorrect + accuracyData[0].totalIncorrect)) *
                    100
                )
                : 0;

        // Calculate words reviewed today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const wordsToday = await UserProgress.countDocuments({
            userId: session.user.id,
            lastReviewed: { $gte: today },
        });

        // Calculate current streak
        const currentStreak = await calculateStreak(session.user.id);

        // Get study sessions count
        const totalSessions = await StudySession.countDocuments({
            userId: session.user.id,
            isCompleted: true,
        });

        const stats = {
            wordsLearned,
            currentStreak: currentStreak.current,
            longestStreak: currentStreak.longest,
            studyTime: user.stats.totalStudyTime || 0,
            dailyGoal: user.preferences.dailyGoal,
            wordsToday,
            accuracy,
            mastery,
            totalSessions,
            level: calculateLevel(wordsLearned),
        };

        return successResponse(stats);
    } catch (error) {
        console.error('GET /api/stats/overall error:', error);
        return errorResponse('Failed to fetch statistics');
    }
}

/**
 * Calculate user's current and longest streak
 */
async function calculateStreak(userId: string) {
    const sessions = await StudySession.find({
        userId,
        isCompleted: true,
    })
        .sort({ startTime: -1 })
        .select('startTime')
        .lean();

    if (sessions.length === 0) {
        return { current: 0, longest: 0 };
    }

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 1;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if studied today or yesterday for current streak
    const lastSession = new Date(sessions[0].startTime);
    lastSession.setHours(0, 0, 0, 0);

    const daysDiff = Math.floor(
        (today.getTime() - lastSession.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff <= 1) {
        currentStreak = 1;

        // Count consecutive days
        for (let i = 1; i < sessions.length; i++) {
            const currentDate = new Date(sessions[i - 1].startTime);
            const previousDate = new Date(sessions[i].startTime);

            currentDate.setHours(0, 0, 0, 0);
            previousDate.setHours(0, 0, 0, 0);

            const diff = Math.floor(
                (currentDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24)
            );

            if (diff === 1) {
                currentStreak++;
                tempStreak++;
            } else if (diff === 0) {
                // Same day, continue
                tempStreak++;
            } else {
                break;
            }

            longestStreak = Math.max(longestStreak, tempStreak);
        }
    }

    // Calculate longest streak from all history
    tempStreak = 1;
    for (let i = 1; i < sessions.length; i++) {
        const currentDate = new Date(sessions[i - 1].startTime);
        const previousDate = new Date(sessions[i].startTime);

        currentDate.setHours(0, 0, 0, 0);
        previousDate.setHours(0, 0, 0, 0);

        const diff = Math.floor(
            (currentDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (diff <= 1) {
            tempStreak++;
        } else {
            longestStreak = Math.max(longestStreak, tempStreak);
            tempStreak = 1;
        }
    }

    longestStreak = Math.max(longestStreak, tempStreak, currentStreak);

    return { current: currentStreak, longest: longestStreak };
}

/**
 * Calculate user level based on words learned
 */
function calculateLevel(wordsLearned: number): string {
    if (wordsLearned < 50) return 'Beginner';
    if (wordsLearned < 200) return 'Elementary';
    if (wordsLearned < 500) return 'Intermediate';
    if (wordsLearned < 1000) return 'Upper Intermediate';
    if (wordsLearned < 2000) return 'Advanced';
    return 'Master';
}