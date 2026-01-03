// hooks/use-words.ts
'use client';

import { useQuery } from '@tanstack/react-query';

interface WordsParams {
    page?: number;
    limit?: number;
    difficulty?: 'easy' | 'medium' | 'hard';
    category?: string;
    search?: string;
}

interface Word {
    _id: string;
    italian: string;
    english: string;
    difficulty: string;
    category: string;
    frequencyRank: number | null;
}

interface WordsResponse {
    success: boolean;
    data: Word[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export function useWords(params: WordsParams = {}) {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.set('page', params.page.toString());
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.difficulty) queryParams.set('difficulty', params.difficulty);
    if (params.category) queryParams.set('category', params.category);
    if (params.search) queryParams.set('search', params.search);

    return useQuery<WordsResponse>({
        queryKey: ['words', params],
        queryFn: async () => {
            const response = await fetch(`/api/words?${queryParams.toString()}`);
            if (!response.ok) {
                throw new Error('Failed to fetch words');
            }
            return response.json();
        },
    });
}