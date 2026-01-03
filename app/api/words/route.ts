// app/api/words/route.ts
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { Word } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import {
    successResponse,
    errorResponse,
    paginatedResponse,
} from '@/lib/api/response';
import { parsePaginationParams, parseQueryParams } from '@/lib/api/validation';

/**
 * GET /api/words - Fetch words with filters and pagination
 */
export async function GET(request: NextRequest) {
    try {
        // Check authentication
        const authResult = await requireAuth();
        if (authResult instanceof Response) {
            return authResult;
        }

        await connectDB();

        const { searchParams } = new URL(request.url);
        const { page, limit, skip } = parsePaginationParams(searchParams);

        // Build filter query
        const filters: any = { isActive: true };

        // Filter by difficulty
        const difficulty = searchParams.get('difficulty');
        if (difficulty && ['easy', 'medium', 'hard'].includes(difficulty)) {
            filters.difficulty = difficulty;
        }

        // Filter by category
        const category = searchParams.get('category');
        if (category) {
            filters.category = category;
        }

        // Search query
        const search = searchParams.get('search');
        if (search) {
            filters.$or = [
                { italian: { $regex: search, $options: 'i' } },
                { english: { $regex: search, $options: 'i' } },
            ];
        }

        // Filter by frequency rank range
        const minFrequency = searchParams.get('minFrequency');
        const maxFrequency = searchParams.get('maxFrequency');
        if (minFrequency || maxFrequency) {
            filters.frequencyRank = {};
            if (minFrequency) filters.frequencyRank.$gte = Number(minFrequency);
            if (maxFrequency) filters.frequencyRank.$lte = Number(maxFrequency);
        }

        // Count total documents
        const total = await Word.countDocuments(filters);

        // Fetch words with pagination
        const words = await Word.find(filters)
            .sort({ frequencyRank: 1 }) // Sort by frequency (most common first)
            .skip(skip)
            .limit(limit)
            .select('-__v')
            .lean();

        return paginatedResponse(words, page, limit, total);
        console.log(words);
    } catch (error) {
        console.error('GET /api/words error:', error);
        return errorResponse('Failed to fetch words');
    }
}

/**
 * POST /api/words - Create new word (admin only for now)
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
        const { italian, english, difficulty, category } = body;

        // Validation
        if (!italian || !english) {
            return errorResponse('Italian and English translations are required', 400);
        }

        if (!['easy', 'medium', 'hard'].includes(difficulty)) {
            return errorResponse('Invalid difficulty level', 400);
        }

        // Check if word already exists
        const existingWord = await Word.findOne({ italian: italian.toLowerCase() });
        if (existingWord) {
            return errorResponse('Word already exists', 409);
        }

        // Create word
        const word = await Word.create({
            italian: italian.toLowerCase(),
            english: english.toLowerCase(),
            difficulty,
            category: category || 'general',
            createdBy: session.user.id,
            isActive: true,
        });

        return successResponse(word, 'Word created successfully', 201);
    } catch (error) {
        console.error('POST /api/words error:', error);
        return errorResponse('Failed to create word');
    }
}