// lib/db/models/Word.ts
import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IWord extends Document {
    _id: Types.ObjectId;
    italian: string;
    english: string;
    difficulty: 'easy' | 'medium' | 'hard';
    category: string;
    frequencyRank: number | null;
    exampleSentence_IT: string | null;
    exampleSentence_EN: string | null;
    audioUrl: string | null;
    createdBy: 'system' | string; // 'system' or userId
    createdAt: Date;
    updatedAt: Date;
    isActive: boolean;
}

const wordSchema = new Schema<IWord>(
    {
        italian: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        english: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard'],
            required: true,
        },
        category: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        frequencyRank: {
            type: Number,
            default: null,
            min: 1,
        },
        exampleSentence_IT: {
            type: String,
            default: null,
        },
        exampleSentence_EN: {
            type: String,
            default: null,
        },
        audioUrl: {
            type: String,
            default: null,
        },
        createdBy: {
            type: String,
            required: true,
            default: 'system',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient queries
wordSchema.index({ italian: 1 });
wordSchema.index({ difficulty: 1 });
wordSchema.index({ category: 1 });
wordSchema.index({ frequencyRank: 1 });
wordSchema.index({ difficulty: 1, category: 1 });
wordSchema.index({ isActive: 1 });
wordSchema.index({ italian: 'text', english: 'text' }); // Text search

const Word: Model<IWord> = mongoose.models.Word || mongoose.model<IWord>('Word', wordSchema);

export default Word;