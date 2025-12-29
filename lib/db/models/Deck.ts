// lib/db/models/Deck.ts
import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IDeck extends Document {
    _id: Types.ObjectId;
    userId: string;
    name: string;
    description: string;
    wordIds: string[];
    isPublic: boolean;
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
    category: string | null;
    createdAt: Date;
    updatedAt: Date;
    stats: {
        totalWords: number;
        timesUsed: number;
        averageAccuracy: number;
    };
}

const deckSchema = new Schema<IDeck>(
    {
        userId: {
            type: String,
            required: true,
            ref: 'User',
        },
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        description: {
            type: String,
            trim: true,
            maxlength: 500,
            default: '',
        },
        wordIds: [
            {
                type: String,
                ref: 'Word',
            },
        ],
        isPublic: {
            type: Boolean,
            default: false,
        },
        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard', 'mixed'],
            default: 'mixed',
        },
        category: {
            type: String,
            default: null,
        },
        stats: {
            totalWords: {
                type: Number,
                default: 0,
                min: 0,
            },
            timesUsed: {
                type: Number,
                default: 0,
                min: 0,
            },
            averageAccuracy: {
                type: Number,
                default: 0,
                min: 0,
                max: 100,
            },
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
deckSchema.index({ userId: 1, name: 1 });
deckSchema.index({ userId: 1, isPublic: 1 });
deckSchema.index({ isPublic: 1, difficulty: 1 });
deckSchema.index({ isPublic: 1, category: 1 });

const Deck: Model<IDeck> = mongoose.models.Deck || mongoose.model<IDeck>('Deck', deckSchema);

export default Deck;