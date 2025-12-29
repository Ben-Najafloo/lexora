// lib/db/models/UserProgress.ts
import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IReviewHistory {
    date: Date;
    correct: boolean;
    timeSpent: number; // seconds
}

export interface IUserProgress extends Document {
    _id: Types.ObjectId;
    userId: string;
    wordId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    masteryLevel: 'new' | 'learning' | 'mastered';
    correctCount: number;
    incorrectCount: number;
    lastReviewed: Date | null;
    nextReviewDate: Date | null;
    streak: number;
    totalTimeSpent: number; // seconds
    reviewHistory: IReviewHistory[];
    createdAt: Date;
    updatedAt: Date;
}

const reviewHistorySchema = new Schema<IReviewHistory>(
    {
        date: {
            type: Date,
            required: true,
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

const userProgressSchema = new Schema<IUserProgress>(
    {
        userId: {
            type: String,
            required: true,
            ref: 'User',
        },
        wordId: {
            type: String,
            required: true,
            ref: 'Word',
        },
        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard'],
            required: true,
        },
        masteryLevel: {
            type: String,
            enum: ['new', 'learning', 'mastered'],
            default: 'new',
        },
        correctCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        incorrectCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        lastReviewed: {
            type: Date,
            default: null,
        },
        nextReviewDate: {
            type: Date,
            default: null,
        },
        streak: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalTimeSpent: {
            type: Number,
            default: 0,
            min: 0,
        },
        reviewHistory: [reviewHistorySchema],
    },
    {
        timestamps: true,
    }
);

// Compound unique index to prevent duplicate progress entries
userProgressSchema.index({ userId: 1, wordId: 1 }, { unique: true });

// Indexes for efficient queries
userProgressSchema.index({ userId: 1, masteryLevel: 1 });
userProgressSchema.index({ userId: 1, nextReviewDate: 1 });
userProgressSchema.index({ userId: 1, difficulty: 1 });
userProgressSchema.index({ userId: 1, lastReviewed: -1 });

const UserProgress: Model<IUserProgress> =
    mongoose.models.UserProgress || mongoose.model<IUserProgress>('UserProgress', userProgressSchema);

export default UserProgress;