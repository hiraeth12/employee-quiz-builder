"use client";

import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileJson,
  FileText,
  PlusCircle,
  RotateCcw,
  Tag,
  XCircle,
} from "lucide-react";
import type { QuizSuccessResponse } from "@/lib/schema";
import { exportQuizAsJson, exportQuizAsMarkdown } from "@/lib/export-quiz";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

interface QuizResultsDashboardProps {
  quiz: QuizSuccessResponse;
  answers: Record<number, number>;
  onRetake: () => void;
  onCreateNew: () => void;
}

function getPerformanceMeta(percent: number): {
  label: string;
  badgeClass: string;
  barClass: string;
} {
  if (percent >= 80) {
    return {
      label: "Excellent Mastery",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
      barClass: "bg-emerald-500",
    };
  }
  if (percent >= 60) {
    return {
      label: "Good Understanding",
      badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
      barClass: "bg-blue-600",
    };
  }
  return {
    label: "Needs Review",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    barClass: "bg-amber-500",
  };
}

export function QuizResultsDashboard({
  quiz,
  answers,
  onRetake,
  onCreateNew,
}: QuizResultsDashboardProps) {
  const total = quiz.questions.length;
  const correctCount = quiz.questions.reduce((acc, q, idx) => {
    return acc + (answers[idx] === q.correctIndex ? 1 : 0);
  }, 0);
  const percent = Math.round((correctCount / total) * 100);
  const perf = getPerformanceMeta(percent);

  return (
    <div className="space-y-6">
      {/* Score Summary Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-600" />
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${perf.badgeClass}`}
              >
                {perf.label}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {correctCount} / {total} — {percent}%
            </h2>
            <p className="text-sm text-slate-600">{quiz.quizTitle}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </button>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <PlusCircle className="h-4 w-4" />
              Create New Quiz
            </button>
          </div>
        </div>

        {/* Score Bar */}
        <div className="mt-6 h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${perf.barClass}`}
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Export Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Download className="h-3.5 w-3.5" />
            Export quiz for HR / L&amp;D LMS:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportQuizAsJson(quiz)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <FileJson className="h-4 w-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => exportQuizAsMarkdown(quiz)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <FileText className="h-4 w-4" />
              Export Markdown
            </button>
          </div>
        </div>
      </div>

      {/* Question-by-Question Breakdown */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900">
          Question Breakdown
        </h3>

        {quiz.questions.map((q, idx) => {
          const userAnswer = answers[idx];
          const isCorrect = userAnswer === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                  <Tag className="h-3.5 w-3.5" />
                  {q.category}
                </div>
                {isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Correct
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                    <XCircle className="h-4 w-4" />
                    Incorrect
                  </span>
                )}
              </div>

              <h4 className="mt-3 text-base font-semibold text-slate-900">
                {idx + 1}. {q.question}
              </h4>

              <div className="mt-4 space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isCorrectOption = optIdx === q.correctIndex;
                  const isUserPick = optIdx === userAnswer;
                  const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                  let containerStyle =
                    "border-slate-200 bg-slate-50/50 text-slate-700";
                  let badgeStyle = "bg-slate-200 text-slate-700";

                  if (isCorrectOption) {
                    containerStyle =
                      "border-emerald-300 bg-emerald-50 text-emerald-950";
                    badgeStyle = "bg-emerald-600 text-white";
                  } else if (isUserPick && !isCorrectOption) {
                    containerStyle =
                      "border-rose-300 bg-rose-50 text-rose-950";
                    badgeStyle = "bg-rose-600 text-white";
                  }

                  return (
                    <div
                      key={optIdx}
                      className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${containerStyle}`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${badgeStyle}`}
                      >
                        {letter}
                      </span>
                      <span className="flex-1 pt-0.5">{opt}</span>
                      {isCorrectOption && (
                        <span className="shrink-0 text-xs font-semibold text-emerald-700">
                          Correct Answer
                        </span>
                      )}
                      {isUserPick && !isCorrectOption && (
                        <span className="shrink-0 text-xs font-semibold text-rose-700">
                          Your Answer
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Explanation */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Explanation
                </p>
                <p className="mt-1 leading-relaxed">{q.explanation}</p>
                {q.sourceUrl && (
                  <a
                    href={q.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Reference source
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sources List */}
      {quiz.sources.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Sources &amp; References
            </h3>
          </div>
          <ul className="mt-3 space-y-2">
            {quiz.sources.map((source, idx) => (
              <li key={`${source.url}-${idx}`}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  <span>{source.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
