// app/(dashboard)/dashboard/page.tsx
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  Target,
  Flame,
  BookOpen,
  Clock,
  Award,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useStats } from "@/hooks/use-stats";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: statsData, isLoading } = useStats();

  const stats = statsData?.data || {
    wordsLearned: 0,
    currentStreak: 0,
    studyTime: 0,
    dailyGoal: 20,
    wordsToday: 0,
    accuracy: 0,
    level: "Beginner",
  };

  const progressPercent = (stats.wordsToday / stats.dailyGoal) * 100;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"> </div>
          <div className="h-4 bg-gray-200 rounded w-1/4"> </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded w-1/2"> </div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-1/3"> </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name || "Learner"} ! 👋
        </h1>
        <p className="text-gray-600 mt-1">
          Ready to continue your Italian learning journey ?
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Current Streak */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Current Streak
            </CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.currentStreak} {stats.currentStreak === 1 ? "day" : "days"}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stats.currentStreak > 0
                ? "Keep it going! 🔥"
                : "Start your streak today!"}
            </p>
          </CardContent>
        </Card>

        {/* Words Learned */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Words Learned
            </CardTitle>
            <BookOpen className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.wordsLearned}
            </div>
            <p className="text-xs text-gray-500 mt-1"> Total vocabulary </p>
          </CardContent>
        </Card>

        {/* Study Time */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Study Time
            </CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.studyTime} min
            </div>
            <p className="text-xs text-gray-500 mt-1"> Total time invested </p>
          </CardContent>
        </Card>

        {/* Daily Goal */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Daily Goal
            </CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.wordsToday} / {stats.dailyGoal}
            </div>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, progressPercent)}%`,
                  }}
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {stats.wordsToday >= stats.dailyGoal
                ? "🎉 Goal completed!"
                : `${stats.dailyGoal - stats.wordsToday} more to go today`}
            </p>
          </CardContent>
        </Card>

        {/* Accuracy */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Accuracy
            </CardTitle>
            <Award className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.accuracy} %
            </div>
            <p className="text-xs text-gray-500 mt-1"> Overall performance </p>
          </CardContent>
        </Card>

        {/* Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Progress
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.level}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stats.wordsLearned > 0
                ? "Keep learning to level up!"
                : "Start learning to level up!"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href="/flashcards"
              className="flex flex-col items-center justify-center p-6 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
            >
              <div className="h-12 w-12 bg-indigo-600 rounded-full flex items-center justify-center mb-3">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-900">
                Practice Flashcards
              </span>
            </a>

            <a
              href="/translate"
              className="flex flex-col items-center justify-center p-6 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <div className="h-12 w-12 bg-purple-600 rounded-full flex items-center justify-center mb-3">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-900">
                Start Translating
              </span>
            </a>

            <a
              href="/decks"
              className="flex flex-col items-center justify-center p-6 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
            >
              <div className="h-12 w-12 bg-green-600 rounded-full flex items-center justify-center mb-3">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-900">
                Browse Decks
              </span>
            </a>

            <a
              href="/stats"
              className="flex flex-col items-center justify-center p-6 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors"
            >
              <div className="h-12 w-12 bg-orange-600 rounded-full flex items-center justify-center mb-3">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-900">
                View Statistics
              </span>
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity - Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm"> No recent activity yet.</p>
            <p className="text-xs mt-1">
              Start learning to see your progress here!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
