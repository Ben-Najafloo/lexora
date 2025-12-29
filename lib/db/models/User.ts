// lib/db/models/User.ts
import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IUser extends Document {
    _id: Types.ObjectId;
    email: string;
    username: string;
    password?: string; // Optional for OAuth users
    name?: string;
    image?: string;
    emailVerified?: Date;
    role: 'user' | 'admin';
    provider: 'credentials' | 'google';
    createdAt: Date;
    updatedAt: Date;
    lastLogin?: Date;
    preferences: {
        dailyGoal: number;
        darkMode: boolean;
        audioEnabled: boolean;
        showExamples: boolean;
        studyMode: 'italian-to-english' | 'english-to-italian' | 'mixed';
    };
    stats: {
        totalWordsLearned: number;
        currentStreak: number;
        longestStreak: number;
        totalStudyTime: number; // in minutes
    };
}

const userSchema = new Schema<IUser>(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 3,
            maxlength: 30,
        },
        password: {
            type: String,
            minlength: 8,
            select: false, // Don't return password by default
        },
        name: {
            type: String,
            trim: true,
        },
        image: {
            type: String,
        },
        emailVerified: {
            type: Date,
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
        provider: {
            type: String,
            enum: ['credentials', 'google'],
            default: 'credentials',
        },
        lastLogin: {
            type: Date,
        },
        preferences: {
            dailyGoal: {
                type: Number,
                default: 20,
                min: 5,
                max: 100,
            },
            darkMode: {
                type: Boolean,
                default: false,
            },
            audioEnabled: {
                type: Boolean,
                default: true,
            },
            showExamples: {
                type: Boolean,
                default: true,
            },
            studyMode: {
                type: String,
                enum: ['italian-to-english', 'english-to-italian', 'mixed'],
                default: 'italian-to-english',
            },
        },
        stats: {
            totalWordsLearned: {
                type: Number,
                default: 0,
            },
            currentStreak: {
                type: Number,
                default: 0,
            },
            longestStreak: {
                type: Number,
                default: 0,
            },
            totalStudyTime: {
                type: Number,
                default: 0,
            },
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ createdAt: -1 });

const User = (mongoose.models.User as mongoose.Model<IUser>) ||
    mongoose.model<IUser>('User', userSchema);

export { User }; // Ensure named export if you use { User } in auth-options
export default User;