// app/(dashboard)/translate/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWords } from "@/hooks/use-words";
import { Check, X, SkipForward, Lightbulb, RotateCcw } from "lucide-react";

export default function TranslatePage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<"correct" | "incorrect" | null>(null);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    skipped: 0,
  });
  const [difficulty, setDifficulty] = useState<
    "easy" | "medium" | "hard" | undefined
  >();
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useWords({
    limit: 20,
    difficulty,
  });

  const words = data?.data || [];
  const currentWord = words[currentIndex];

  useEffect(() => {
    // Focus input on mount and when moving to next word
    inputRef.current?.focus();
  }, [currentIndex]);

  const checkAnswer = async () => {
    if (!userAnswer.trim() || !currentWord) return;

    const userLower = userAnswer.trim().toLowerCase();
    const correctLower = currentWord.english.toLowerCase();
    const isCorrect = userLower === correctLower;

    setResult(isCorrect ? "correct" : "incorrect");
    setSessionStats((prev) => ({
      ...prev,
      correct: prev.correct + (isCorrect ? 1 : 0),
      incorrect: prev.incorrect + (isCorrect ? 0 : 1),
    }));

    // Update progress
    try {
      await fetch(`/api/progress/${currentWord._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correct: isCorrect,
          timeSpent: 15,
        }),
      });
    } catch (error) {
      console.error("Failed to update progress:", error);
    }
  };

  const handleNext = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setUserAnswer("");
      setShowHint(false);
      setResult(null);
    }
  };

  const handleSkip = () => {
    setSessionStats((prev) => ({ ...prev, skipped: prev.skipped + 1 }));
    handleNext();
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setUserAnswer("");
    setShowHint(false);
    setResult(null);
    setSessionStats({ correct: 0, incorrect: 0, skipped: 0 });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !result) {
      checkAnswer();
    } else if (e.key === "Enter" && result) {
      handleNext();
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"> </div>
          <div className="h-96 bg-gray-200 rounded"> </div>
        </div>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">
          {" "}
          Translation Practice{" "}
        </h1>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-gray-500">
              {" "}
              No words available.Try changing the filter.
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
          {" "}
          Session Complete! 🎉
        </h1>

        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-6">
              <div className="text-6xl">🌟</div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {" "}
                  Excellent Work!{" "}
                </h2>
                <p className="text-gray-600">
                  {" "}
                  You've practiced {total} translations
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-green-600">
                    {" "}
                    {sessionStats.correct}{" "}
                  </div>
                  <div className="text-sm text-gray-600"> Correct </div>
                </div>
                <div className="bg-red-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-red-600">
                    {" "}
                    {sessionStats.incorrect}{" "}
                  </div>
                  <div className="text-sm text-gray-600"> Incorrect </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-blue-600">
                    {" "}
                    {accuracy} %{" "}
                  </div>
                  <div className="text-sm text-gray-600"> Accuracy </div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Button onClick={handleRestart} size="lg">
                  <RotateCcw className="mr-2 h-5 w-5" />
                  Start New Session
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <a href="/dashboard"> Back to Dashboard </a>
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
          <h1 className="text-3xl font-bold text-gray-900">
            {" "}
            Translation Practice{" "}
          </h1>
          <p className="text-gray-600 mt-1">
            Word {currentIndex + 1} of {words.length}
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
          className="bg-purple-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Session Stats */}
      <div className="flex gap-4">
        <div className="flex items-center gap-2 text-sm">
          <Check className="h-4 w-4 text-green-600" />
          <span className="font-medium text-green-600">
            {" "}
            {sessionStats.correct}{" "}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <X className="h-4 w-4 text-red-600" />
          <span className="font-medium text-red-600">
            {" "}
            {sessionStats.incorrect}{" "}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <SkipForward className="h-4 w-4 text-gray-600" />
          <span className="font-medium text-gray-600">
            {" "}
            {sessionStats.skipped}{" "}
          </span>
        </div>
      </div>

      {/* Word Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Translate this word </CardTitle>
            <div className="flex gap-2">
              <span className="inline-block px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                {currentWord?.difficulty}
              </span>
              <span className="inline-block px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                {currentWord?.category}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Italian Word */}
          <div className="text-center py-8">
            <p className="text-sm text-gray-500 mb-2 uppercase tracking-wide">
              Italian
            </p>
            <h2 className="text-5xl font-bold text-gray-900">
              {currentWord?.italian}
            </h2>
          </div>

          {/* Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Your Translation:
            </label>
            <Input
              ref={inputRef}
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type the English translation..."
              className="text-lg h-12"
              disabled={result !== null}
            />
          </div>

          {/* Hint */}
          {showHint && (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="h-5 w-5 text-yellow-600" />
                <span className="font-semibold text-yellow-800"> Hint: </span>
              </div>
              <p className="text-yellow-900">
                The word starts with "
                {currentWord?.english?.charAt(0).toUpperCase()}" and has{" "}
                {currentWord?.english?.length} letters.
              </p>
            </div>
          )}

          {/* Result */}
          {result && (
            <div
              className={`rounded-lg p-4 border-2 ${
                result === "correct"
                  ? "bg-green-50 border-green-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                {result === "correct" ? (
                  <>
                    <Check className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-green-800">
                      {" "}
                      Correct! 🎉
                    </span>
                  </>
                ) : (
                  <>
                    <X className="h-5 w-5 text-red-600" />
                    <span className="font-semibold text-red-800">
                      {" "}
                      Not quite...
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm text-gray-700">
                Your answer: <strong>{userAnswer} </strong>
              </p>
              {result === "incorrect" && (
                <p className="text-sm text-gray-700 mt-1">
                  Correct answer: <strong>{currentWord?.english} </strong>
                </p>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            {!result ? (
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={checkAnswer}
                  disabled={!userAnswer.trim()}
                  size="lg"
                  className="h-12"
                >
                  <Check className="mr-2 h-5 w-5" />
                  Check Answer
                </Button>
                <Button
                  onClick={() => setShowHint(true)}
                  disabled={showHint}
                  variant="outline"
                  size="lg"
                  className="h-12"
                >
                  <Lightbulb className="mr-2 h-5 w-5" />
                  Get Hint
                </Button>
              </div>
            ) : (
              <Button onClick={handleNext} size="lg" className="w-full h-12">
                Next Word
              </Button>
            )}

            <Button onClick={handleSkip} variant="ghost" className="w-full">
              <SkipForward className="mr-2 h-4 w-4" />
              Skip this word
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Keyboard Shortcuts */}
      <Card className="bg-gray-50">
        <CardContent className="py-3">
          <p className="text-xs text-gray-600">
            <span className="font-semibold"> Keyboard shortcuts: </span> Enter -
            Check answer / Next word
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
