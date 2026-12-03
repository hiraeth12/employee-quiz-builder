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
  XCircle,
} from "lucide-react";
import type { QuizSuccessResponse } from "@/lib/schema";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

interface QuizResultsDashboardProps {
  quiz: QuizSuccessResponse;
  answers: Record<number, number>;
  onRetake: () => void;
  onCreateNew: () => void;
  onExportJson: () => void;
  onExportMarkdown: () => void;
}

function getPerformanceMeta(percent: number): {
  label: string;
  badgeClass: string;
  barClass: string;
} {
  if (percent >= 80) {
    return {
      label: "Excellent Mastery",
      badgeClass: "border-emerald-300 bg-emerald-50 text-emerald-900",
      barClass: "bg-emerald-700",
    };
  }
  if (percent >= 60) {
    return {
      label: "Good Understanding",
      badgeClass: "border-blue-300 bg-blue-50 text-blue-900",
      barClass: "bg-blue-700",
    };
  }
  return {
    label: "Needs Review",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
    barClass: "bg-amber-600",
  };
}

function formatHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Reference";
  }
}

export function QuizResultsDashboard({
  quiz,
  answers,
  onRetake,
  onCreateNew,
  onExportJson,
  onExportMarkdown,
}: QuizResultsDashboardProps) {
  const total = quiz.questions.length;
  const correctCount = quiz.questions.reduce((acc, q, idx) => {
    return acc + (answers[idx] === q.correctIndex ? 1 : 0);
  }, 0);
  const incorrectCount = total - correctCount;
  const percent = Math.round((correctCount / total) * 100);
  const scoreScale = correctCount / total;
  const perf = getPerformanceMeta(percent);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
      <aside
        aria-label="Assessment score summary, exports, and sources"
        className="space-y-5 lg:sticky lg:top-24 lg:col-span-4"
      >
        <section
          aria-labelledby="results-summary-heading"
          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="space-y-2.5">
            <h2
              id="results-summary-heading"
              className="text-lg font-semibold tracking-tight text-balance text-slate-900 sm:text-xl"
            >
              {quiz.quizTitle}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${perf.badgeClass}`}
              >
                <Award aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                {perf.label}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {quiz.targetRole}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {quiz.difficulty}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3.5 ring-1 ring-inset ring-slate-200/80">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                {percent}%
              </span>
              <span className="text-xs font-semibold tabular-nums text-slate-700">
                {correctCount} of {total} correct
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Assessment score percentage"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80"
            >
              <div
                className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out) ${perf.barClass}`}
                style={{ transform: `scaleX(${scoreScale})` }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-[background-color,border-color,transform] duration-150 ease-(--ease-out) hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1 active:scale-[0.985]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Retake Quiz</span>
            </button>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-[background-color,box-shadow,transform] duration-150 ease-(--ease-out) hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1 active:scale-[0.985]"
            >
              <PlusCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Create New Quiz</span>
            </button>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-slate-200/80 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Download
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-slate-600"
              />
              <span>Export assessment package for HR / LMS:</span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1 active:scale-[0.985]"
              >
                <FileJson aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={onExportMarkdown}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1 active:scale-[0.985]"
              >
                <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Export Markdown</span>
              </button>
            </div>
          </div>
        </section>

        {quiz.sources.length > 0 && (
          <section
            aria-labelledby="sources-heading"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
          >
            <div className="flex items-center gap-2 border-b border-slate-200/80 pb-3.5">
              <BookOpen
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-blue-700"
              />
              <h3
                id="sources-heading"
                className="text-sm font-semibold tracking-tight text-slate-900"
              >
                Verified Sources &amp; References
              </h3>
            </div>
            <ul className="mt-2.5 divide-y divide-slate-100">
              {quiz.sources.map((source, idx) => (
                <li key={`${source.url}-${idx}`}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors duration-150 ease-(--ease-color) hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium leading-snug text-blue-800 break-words group-hover:underline sm:text-sm">
                        {source.title}
                      </p>
                      <p
                        translate="no"
                        className="mt-0.5 truncate text-xs text-slate-600"
                      >
                        {formatHostname(source.url)}
                      </p>
                    </div>
                    <ExternalLink
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-blue-700"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>

      <section
        aria-labelledby="breakdown-heading"
        className="space-y-4 lg:col-span-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h3
            id="breakdown-heading"
            className="text-base font-semibold tracking-tight text-slate-900"
          >
            Question Breakdown
          </h3>
          <p className="text-xs font-medium tabular-nums text-slate-600">
            <span className="text-emerald-800">{correctCount} correct</span>
            {" · "}
            <span className="text-rose-800">{incorrectCount} incorrect</span>
          </p>
        </div>

        {quiz.questions.map((q, idx) => {
          const userAnswer = answers[idx];
          const isCorrect = userAnswer === q.correctIndex;

          return (
            <article
              key={q.id}
              className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/70 px-5 py-3 sm:px-6">
                <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-slate-800">
                    Question {idx + 1}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="font-medium text-slate-600">
                    {q.category}
                  </span>
                </div>

                {isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                    />
                    <span>Correct</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-900">
                    <XCircle
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-rose-700"
                    />
                    <span>Incorrect</span>
                  </span>
                )}
              </div>

              <div className="p-5 sm:p-6">
                <h4 className="text-base font-semibold leading-relaxed text-pretty text-slate-900">
                  {q.question}
                </h4>

                <ul className="mt-4 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrectOption = optIdx === q.correctIndex;
                    const isUserPick = optIdx === userAnswer;
                    const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                    let rowStyle = "bg-slate-50/80 text-slate-700";
                    let badgeStyle =
                      "border border-slate-300 bg-white text-slate-700";

                    if (isCorrectOption) {
                      rowStyle =
                        "border border-emerald-300 bg-emerald-50/80 text-emerald-950";
                      badgeStyle =
                        "border border-emerald-700 bg-emerald-700 text-white";
                    } else if (isUserPick && !isCorrectOption) {
                      rowStyle =
                        "border border-rose-300 bg-rose-50/80 text-rose-950";
                      badgeStyle =
                        "border border-rose-700 bg-rose-700 text-white";
                    }

                    return (
                      <li
                        key={optIdx}
                        className={`flex flex-col gap-2 rounded-xl px-3.5 py-3 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-3 ${rowStyle}`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <span
                            aria-hidden="true"
                            translate="no"
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${badgeStyle}`}
                          >
                            {letter}
                          </span>
                          <span className="min-w-0 flex-1 leading-relaxed break-words">
                            {opt}
                          </span>
                        </div>

                        {isCorrectOption && (
                          <span className="inline-flex shrink-0 items-center gap-1 self-start rounded bg-emerald-100/90 px-2 py-0.5 text-xs font-semibold text-emerald-900 sm:self-center">
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-emerald-800"
                            />
                            <span>
                              {isUserPick
                                ? "Your Answer · Correct"
                                : "Correct Answer"}
                            </span>
                          </span>
                        )}

                        {isUserPick && !isCorrectOption && (
                          <span className="inline-flex shrink-0 items-center gap-1 self-start rounded bg-rose-100/90 px-2 py-0.5 text-xs font-semibold text-rose-900 sm:self-center">
                            <XCircle
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-rose-800"
                            />
                            <span>Your Answer</span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="border-t border-slate-200/80 bg-slate-50/60 px-5 py-4 sm:px-6">
                <p className="text-xs font-semibold text-slate-800">
                  Explanation
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {q.explanation}
                </p>
                {q.sourceUrl && (
                  <div className="mt-3">
                    <a
                      href={q.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-blue-800 transition-[background-color,border-color,color] duration-150 ease-(--ease-color) hover:border-blue-300 hover:bg-blue-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1"
                    >
                      <span>Verified source ({formatHostname(q.sourceUrl)})</span>
                      <ExternalLink
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0"
                      />
                    </a>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
