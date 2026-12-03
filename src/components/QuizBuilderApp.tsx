"use client";

import { useState } from "react";
import { GraduationCap } from "lucide-react";
import type {
  QuizInput,
  QuizRejectedResponse,
  QuizResponse,
  QuizSuccessResponse,
} from "@/lib/schema";
import { QuizGeneratorForm } from "./QuizGeneratorForm";
import { QuizRunner } from "./QuizRunner";
import { QuizResultsDashboard } from "./QuizResultsDashboard";

type AppPhase = "form" | "taking" | "result";

const INITIAL_INPUT: QuizInput = {
  topic: "",
  targetRole: "General Employee",
  difficulty: "Intermediate",
  questionCount: 5,
  language: "en",
};

const STEPS: { key: AppPhase; label: string }[] = [
  { key: "form", label: "1. Configure" },
  { key: "taking", label: "2. Take Quiz" },
  { key: "result", label: "3. Review & Export" },
];

export function QuizBuilderApp() {
  const [phase, setPhase] = useState<AppPhase>("form");
  const [input, setInput] = useState<QuizInput>(INITIAL_INPUT);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [rejected, setRejected] = useState<QuizRejectedResponse | null>(null);
  const [quiz, setQuiz] = useState<QuizSuccessResponse | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleGenerate = async () => {
    setIsLoading(true);
    setApiError(null);
    setRejected(null);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = (await response.json()) as
        | QuizResponse
        | { error?: string };

      if (!response.ok) {
        const message =
          "error" in data && typeof data.error === "string"
            ? data.error
            : `Request failed with status ${response.status}.`;
        setApiError(message);
        return;
      }

      const quizResponse = data as QuizResponse;
      if (quizResponse.status === "rejected") {
        setRejected(quizResponse);
        return;
      }

      setQuiz(quizResponse);
      setAnswers({});
      setCurrentIndex(0);
      setPhase("taking");
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : "Network error while generating quiz.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAnswer = (questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setPhase("taking");
  };

  const handleCreateNew = () => {
    setQuiz(null);
    setAnswers({});
    setCurrentIndex(0);
    setApiError(null);
    setRejected(null);
    setPhase("form");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                99 Group — Employee Quiz Builder
              </h1>
              <p className="text-xs text-slate-500">
                Internal Learning &amp; Development Portal
              </p>
            </div>
          </div>

          <nav aria-label="Quiz progress" className="flex items-center gap-1.5">
            {STEPS.map((step) => {
              const active = step.key === phase;
              return (
                <span
                  key={step.key}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {phase === "form" && (
          <QuizGeneratorForm
            input={input}
            isLoading={isLoading}
            apiError={apiError}
            rejected={rejected}
            onChange={setInput}
            onSubmit={handleGenerate}
            onClearRejection={() => setRejected(null)}
          />
        )}

        {phase === "taking" && quiz && (
          <QuizRunner
            quiz={quiz}
            currentIndex={currentIndex}
            answers={answers}
            onSelectAnswer={handleSelectAnswer}
            onNavigate={setCurrentIndex}
            onSubmitQuiz={() => setPhase("result")}
          />
        )}

        {phase === "result" && quiz && (
          <QuizResultsDashboard
            quiz={quiz}
            answers={answers}
            onRetake={handleRetake}
            onCreateNew={handleCreateNew}
          />
        )}
      </main>
    </div>
  );
}
