// lib/db/models/StudySession.ts
import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IWordReview {
    wordId: string;
    correct: boolean;
    timeSpent: number; // seconds
}

export interface IStudySession extends Document {
    _id: Types.ObjectId;
    userId: string;
    startTime: Date;
    endTime: Date | null;
    mode: 'flashcard' | 'translation' | 'quiz';
    wordsReviewed: IWordReview[];
    performance: {
        correct: number;
        incorrect: number;
        skipped: number;
    };
    totalTimeSpent: number; // seconds
    isCompleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const wordReviewSchema = new Schema<IWordReview>(
    {
        wordId: {
            type: String,
            required: true,
            ref: 'Word',
        },
        correct: {
            type: Boolean,
            required: true,
        },
        timeSpent: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: false }
);

const studySessionSchema = new Schema<IStudySession>(
    {
        userId: {
            type: String,
            required: true,
            ref: 'User',
        },
        startTime: {
            type: Date,
            required: true,
            default: Date.now,
        },
        endTime: {
            type: Date,
            default: null,
        },
        mode: {
            type: String,
            enum: ['flashcard', 'translation', 'quiz'],
            required: true,
        },
        wordsReviewed: [wordReviewSchema],
        performance: {
            correct: {
                type: Number,
                default: 0,
                min: 0,
            },
            incorrect: {
                type: Number,
                default: 0,
                min: 0,
            },
            skipped: {
                type: Number,
                default: 0,
                min: 0,
            },
        },
        totalTimeSpent: {
            type: Number,
            default: 0,
            min: 0,
        },
        isCompleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
studySessionSchema.index({ userId: 1, startTime: -1 });
studySessionSchema.index({ userId: 1, isCompleted: 1 });
studySessionSchema.index({ userId: 1, mode: 1 });

const StudySession: Model<IStudySession> =
    mongoose.models.StudySession || mongoose.model<IStudySession>('StudySession', studySessionSchema);

export default StudySession;