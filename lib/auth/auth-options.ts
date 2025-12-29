// lib/auth/auth-options.ts
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import connectDB from '@/lib/db/mongodb';
import { User } from '@/lib/db/models';
import { verifyPassword } from './password';

export const authOptions: NextAuthOptions = {
    providers: [
        // Credentials Provider (Email/Password)
        CredentialsProvider({
            id: 'credentials',
            name: 'Credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error('Email and password are required');
                }

                try {
                    await connectDB();

                    // Find user with password field
                    const user = await User.findOne({ email: credentials.email }).select('+password');

                    if (!user) {
                        throw new Error('Invalid email or password');
                    }

                    // Check if user has password (not OAuth user)
                    if (!user.password) {
                        throw new Error('Please sign in with Google');
                    }

                    // Verify password
                    const isValid = await verifyPassword(credentials.password, user.password);

                    if (!isValid) {
                        throw new Error('Invalid email or password');
                    }

                    // Update last login
                    user.lastLogin = new Date();
                    await user.save();

                    return {
                        id: user._id.toString(),
                        email: user.email,
                        name: user.name,
                        image: user.image,
                        role: user.role,
                    };
                } catch (error) {
                    console.error('Auth error:', error);
                    throw error;
                }
            },
        }),

        // Google Provider
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
            authorization: {
                params: {
                    prompt: 'consent',
                    access_type: 'offline',
                    response_type: 'code',
                },
            },
        }),
    ],

    callbacks: {
        async signIn({ user, account, profile }) {
            if (account?.provider === 'google') {
                try {
                    await connectDB();

                    // Check if user exists
                    let existingUser = await User.findOne({ email: user.email });

                    if (!existingUser) {
                        // Create new user from Google profile
                        const username = user.email?.split('@')[0] || `user_${Date.now()}`;

                        existingUser = await User.create({
                            email: user.email,
                            username,
                            name: user.name,
                            image: user.image,
                            provider: 'google',
                            emailVerified: new Date(),
                            lastLogin: new Date(),
                        });
                    } else {
                        // Update last login
                        existingUser.lastLogin = new Date();
                        await existingUser.save();
                    }

                    return true;
                } catch (error) {
                    console.error('Google sign in error:', error);
                    return false;
                }
            }

            return true;
        },

        async jwt({ token, user, trigger, session }) {
            // Initial sign in
            if (user) {
                token.id = user.id;
                token.role = user.role;
            }

            // Handle session update
            if (trigger === 'update' && session) {
                return { ...token, ...session.user };
            }

            return token;
        },

        async session({ session, token }) {
            if (token && session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as 'user' | 'admin';
            }

            return session;
        },
    },

    pages: {
        signIn: '/login',
        error: '/login',
    },

    session: {
        strategy: 'jwt',
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },

    secret: process.env.NEXTAUTH_SECRET,

    debug: process.env.NODE_ENV === 'development',
};