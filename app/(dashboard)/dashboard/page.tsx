// app/(dashboard)/dashboard/page.tsx
import { getSession } from "@/lib/auth/middleware";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  Target,
  Flame,
  BookOpen,
  Clock,
  Award,
} from "lucide-react";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user;

  // Mock data - we'll replace with real data from database later
  const stats = {
    wordsLearned: 0,
    currentStreak: 0,
    studyTime: 0,
    dailyGoal: 20,
    wordsToday: 0,
    accuracy: 0,
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl text-gray-900">
          Welcome back, {user.name?.toUpperCase() || "Learner"}!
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
            <Flame className="h-6 w-6 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.currentStreak} days
            </div>
            <p className="text-xs text-gray-500 mt-1">Keep it going! 🔥</p>
          </CardContent>
        </Card>

        {/* Words Learned */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Words Learned
            </CardTitle>
            <BookOpen className="h-6 w-6 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.wordsLearned}
            </div>
            <p className="text-xs text-gray-500 mt-1">Total vocabulary</p>
          </CardContent>
        </Card>

        {/* Study Time */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Study Time
            </CardTitle>
            <Clock className="h-6 w-6 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.studyTime} min
            </div>
            <p className="text-xs text-gray-500 mt-1">Total time invested</p>
          </CardContent>
        </Card>

        {/* Daily Goal */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Daily Goal
            </CardTitle>
            <Target className="h-6 w-6 text-green-500" />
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
                    width: `${(stats.wordsToday / stats.dailyGoal) * 100}%`,
                  }}
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {stats.dailyGoal - stats.wordsToday} more to go today
            </p>
          </CardContent>
        </Card>

        {/* Accuracy */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Accuracy
            </CardTitle>
            <Award className="h-6 w-6 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats.accuracy} %
            </div>
            <p className="text-xs text-gray-500 mt-1">Overall performance</p>
          </CardContent>
        </Card>

        {/* Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Progress
            </CardTitle>
            <TrendingUp className="h-6 w-6 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">Beginner</div>
            <p className="text-xs text-gray-500 mt-1">
              Keep learning to level up!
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
