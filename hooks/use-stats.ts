// hooks/use-stats.ts
'use client';

import { useQuery } from '@tanstack/react-query';

interface Stats {
    wordsLearned: number;
    currentStreak: number;
    longestStreak: number;
    studyTime: number;
    dailyGoal: number;
    wordsToday: number;
    accuracy: number;
    mastery: {
        new: number;
        learning: number;
        mastered: number;
    };
    totalSessions: number;
    level: string;
}

interface StatsResponse {
    success: boolean;
    data: Stats;
}

export function useStats() {
    return useQuery<StatsResponse>({
        queryKey: ['stats', 'overall'],
        queryFn: async () => {
            const response = await fetch('/api/stats/overall');
            if (!response.ok) {
                throw new Error('Failed to fetch stats');
            }
            return response.json();
        },
        staleTime: 60 * 1000, // Cache for 1 minute
    });
}