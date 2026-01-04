// app/(dashboard)/flashcards/page.tsx
"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useWords } from "@/hooks/use-words";
import { Check, X, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

export default function FlashcardsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
  });
  const [difficulty, setDifficulty] = useState<
    "easy" | "medium" | "hard" | undefined
  >();

  const { data, isLoading } = useWords({
    limit: 20,
    difficulty,
  });

  const words = data?.data || [];
  const currentWord = words[currentIndex];

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleAnswer = async (correct: boolean) => {
    setWasCorrect(correct);
    setShowResult(true);

    // Update stats
    setSessionStats((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      incorrect: prev.incorrect + (correct ? 0 : 1),
    }));

    // Update progress in backend
    if (currentWord) {
      try {
        await fetch(`/api/progress/${currentWord._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            correct,
            timeSpent: 10, // Simple time tracking
          }),
        });
      } catch (error) {
        console.error("Failed to update progress:", error);
      }
    }

    // Auto-advance after 1 second
    setTimeout(() => {
      handleNext();
    }, 1000);
  };

  const handleNext = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
      setShowResult(false);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
      setShowResult(false);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowResult(false);
    setSessionStats({ correct: 0, incorrect: 0 });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Flashcards</h1>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-gray-500">
              No words available. Try changing the filter.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentIndex >= words.length) {
    // Session complete
    const total = sessionStats.correct + sessionStats.incorrect;
    const accuracy =
      total > 0 ? Math.round((sessionStats.correct / total) * 100) : 0;

    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Session Complete! 🎉
        </h1>

        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-6">
              <div className="text-6xl">✨</div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  Great Work!
                </h2>
                <p className="text-gray-600">You've reviewed {total} words</p>
              </div>

              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-green-600">
                    {sessionStats.correct}
                  </div>
                  <div className="text-sm text-gray-600">Correct</div>
                </div>
                <div className="bg-red-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-red-600">
                    {sessionStats.incorrect}
                  </div>
                  <div className="text-sm text-gray-600">Incorrect</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-blue-600">
                    {accuracy}%
                  </div>
                  <div className="text-sm text-gray-600">Accuracy</div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Button onClick={handleRestart} size="lg">
                  <RotateCcw className="mr-2 h-5 w-5" />
                  Start New Session
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <a href="/dashboard">Back to Dashboard</a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progress = ((currentIndex + 1) / words.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Flashcards</h1>
          <p className="text-gray-600 mt-1">
            Card {currentIndex + 1} of {words.length}
          </p>
        </div>

        {/* Difficulty Filter */}
        <div className="flex gap-2">
          <Button
            variant={difficulty === undefined ? "default" : "outline"}
            size="sm"
            onClick={() => setDifficulty(undefined)}
          >
            All
          </Button>
          <Button
            variant={difficulty === "easy" ? "default" : "outline"}
            size="sm"
            onClick={() => setDifficulty("easy")}
          >
            Easy
          </Button>
          <Button
            variant={difficulty === "medium" ? "default" : "outline"}
            size="sm"
            onClick={() => setDifficulty("medium")}
          >
            Medium
          </Button>
          <Button
            variant={difficulty === "hard" ? "default" : "outline"}
            size="sm"
            onClick={() => setDifficulty("hard")}
          >
            Hard
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Session Stats */}
      <div className="flex gap-4">
        <div className="flex items-center gap-2 text-sm">
          <Check className="h-4 w-4 text-green-600" />
          <span className="font-medium text-green-600">
            {sessionStats.correct}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <X className="h-4 w-4 text-red-600" />
          <span className="font-medium text-red-600">
            {sessionStats.incorrect}
          </span>
        </div>
      </div>

      {/* Flashcard */}
      <div
        className={`relative h-96 cursor-pointer perspective-1000 ${
          showResult ? (wasCorrect ? "animate-pulse" : "animate-pulse") : ""
        }`}
        onClick={!showResult ? handleFlip : undefined}
      >
        <div
          className="relative w-full h-full transition-transform duration-500"
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Front - Italian */}
          <Card
            className={`absolute w-full h-full flex items-center justify-center ${
              showResult
                ? wasCorrect
                  ? "border-4 border-green-500 bg-green-50"
                  : "border-4 border-red-500 bg-red-50"
                : "border-2 border-gray-200 bg-linear-to-br from-indigo-50 to-purple-50"
            }`}
            style={{ backfaceVisibility: "hidden" }}
          >
            <CardContent className="text-center p-8">
              <p className="text-sm text-gray-500 mb-4 uppercase tracking-wide">
                Italian
              </p>
              <h2 className="text-6xl font-bold text-gray-900 mb-4">
                {currentWord?.italian}
              </h2>
              <p className="text-sm text-gray-500">
                {isFlipped ? "" : "Click to reveal translation"}
              </p>
              <div className="mt-4">
                <span className="inline-block px-3 py-1 bg-white rounded-full text-xs font-medium text-gray-600">
                  {currentWord?.difficulty}
                </span>
                <span className="inline-block px-3 py-1 bg-white rounded-full text-xs font-medium text-gray-600 ml-2">
                  {currentWord?.category}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Back - English */}
          <Card
            className={`absolute w-full h-full flex items-center justify-center ${
              showResult
                ? wasCorrect
                  ? "border-4 border-green-500 bg-green-50"
                  : "border-4 border-red-500 bg-red-50"
                : "border-2 border-gray-200 bg-linear-to-br from-purple-50 to-pink-50"
            }`}
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <CardContent className="text-center p-8">
              <p className="text-sm text-gray-500 mb-4 uppercase tracking-wide">
                English
              </p>
              <h2 className="text-6xl font-bold text-gray-900 mb-4">
                {currentWord?.english || "Not translated yet"}
              </h2>
              <p className="text-sm text-gray-500">Did you know this one?</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        {isFlipped && !showResult ? (
          <div className="grid grid-cols-2 gap-4">
            <Button
              size="lg"
              variant="destructive"
              onClick={() => handleAnswer(false)}
              className="h-16 text-lg"
            >
              <X className="mr-2 h-6 w-6" />
              Didn't Know
            </Button>
            <Button
              size="lg"
              onClick={() => handleAnswer(true)}
              className="h-16 text-lg bg-green-600 hover:bg-green-700"
            >
              <Check className="mr-2 h-6 w-6" />
              Knew It!
            </Button>
          </div>
        ) : !showResult ? (
          <Button
            size="lg"
            className="w-full h-16 text-lg"
            onClick={handleFlip}
          >
            Show Translation
          </Button>
        ) : null}

        {/* Navigation */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="flex-1"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            onClick={handleNext}
            disabled={currentIndex >= words.length - 1}
            className="flex-1"
          >
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Keyboard Shortcuts Help */}
      <Card className="bg-gray-50">
        <CardContent className="py-3">
          <p className="text-xs text-gray-600">
            <span className="font-semibold">Keyboard shortcuts:</span> Space -
            Flip card • 1 - Didn't know • 2 - Knew it • ← → - Navigate
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
