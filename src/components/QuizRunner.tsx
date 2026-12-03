"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Tag,
  Send,
} from "lucide-react";
import type { QuizSuccessResponse } from "@/lib/schema";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

interface QuizRunnerProps {
  quiz: QuizSuccessResponse;
  currentIndex: number;
  answers: Record<number, number>;
  onSelectAnswer: (questionIndex: number, optionIndex: number) => void;
  onNavigate: (index: number) => void;
  onSubmitQuiz: () => void;
}

export function QuizRunner({
  quiz,
  currentIndex,
  answers,
  onSelectAnswer,
  onNavigate,
  onSubmitQuiz,
}: QuizRunnerProps) {
  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentIndex];
  const selectedOption = answers[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === totalQuestions;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;
  const progressPercent = Math.round(
    ((currentIndex + 1) / totalQuestions) * 100,
  );

  return (
    <div className="space-y-6">
      {/* Quiz Header & Progress */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {quiz.targetRole}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {quiz.difficulty}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
            {quiz.language}
          </span>
        </div>

        <h2 className="mt-3 text-xl font-bold text-slate-900">
          {quiz.quizTitle}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {quiz.summary}
        </p>

        {/* Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <span>
              {answeredCount} / {totalQuestions} answered
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Stepper Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {quiz.questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = answers[idx] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onNavigate(idx)}
                className={`h-8 w-8 rounded-lg text-xs font-semibold transition ${
                  isCurrent
                    ? "bg-blue-600 text-white shadow-sm"
                    : isAnswered
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                aria-label={`Go to question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          <Tag className="h-3.5 w-3.5" />
          {currentQuestion.category}
        </div>

        <h3 className="text-lg font-semibold leading-snug text-slate-900">
          {currentIndex + 1}. {currentQuestion.question}
        </h3>

        <div className="mt-6 space-y-3">
          {currentQuestion.options.map((option, optIdx) => {
            const isSelected = selectedOption === optIdx;
            const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);
            return (
              <button
                key={optIdx}
                type="button"
                onClick={() => onSelectAnswer(currentIndex, optIdx)}
                className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {letter}
                </span>
                <span className="flex-1 pt-0.5 text-sm leading-relaxed text-slate-800">
                  {option}
                </span>
                {isSelected && (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                )}
              </button>
            );
          })}
        </div>

        {/* Navigation Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onNavigate(currentIndex - 1)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() => onNavigate(currentIndex + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex flex-col items-end gap-1.5">
              <button
                type="button"
                disabled={!allAnswered}
                onClick={onSubmitQuiz}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Send className="h-4 w-4" />
                Submit Quiz
              </button>
              {!allAnswered && (
                <span className="text-xs text-amber-600">
                  Answer all {totalQuestions} questions to submit (
                  {totalQuestions - answeredCount} remaining)
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
