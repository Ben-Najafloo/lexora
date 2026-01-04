// hooks/use-study-session.ts
'use client';

import { useState, useEffect, useRef } from 'react';

interface SessionData {
    mode: 'flashcard' | 'translation' | 'quiz';
    correct: number;
    incorrect: number;
    skipped: number;
    startTime: Date;
}

export function useStudySession(mode: 'flashcard' | 'translation' | 'quiz') {
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [stats, setStats] = useState({ correct: 0, incorrect: 0, skipped: 0 });
    const startTimeRef = useRef<Date>(new Date());

    // Start session on mount
    useEffect(() => {
        startSession();
        return () => {
            // End session on unmount
            if (sessionId) {
                endSession();
            }
        };
    }, []);

    const startSession = async () => {
        try {
            const response = await fetch('/api/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode }),
            });

            if (response.ok) {
                const data = await response.json();
                setSessionId(data.data._id);
                startTimeRef.current = new Date();
            }
        } catch (error) {
            console.error('Failed to start session:', error);
        }
    };

    const endSession = async () => {
        if (!sessionId) return;

        const totalTimeSpent = Math.floor(
            (new Date().getTime() - startTimeRef.current.getTime()) / 1000
        );

        try {
            await fetch(`/api/sessions/${sessionId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    performance: stats,
                    totalTimeSpent,
                    isCompleted: true,
                }),
            });
        } catch (error) {
            console.error('Failed to end session:', error);
        }
    };

    const updateStats = (type: 'correct' | 'incorrect' | 'skipped') => {
        setStats(prev => ({
            ...prev,
            [type]: prev[type] + 1,
        }));
    };

    return {
        sessionId,
        stats,
        updateStats,
        endSession,
    };
}