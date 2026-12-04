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
      badgeClass: "border-success-border bg-success-soft text-success-text",
      barClass: "bg-success",
    };
  }
  if (percent >= 60) {
    return {
      label: "Good Understanding",
      badgeClass:
        "border-primary-soft-border bg-primary-soft text-primary-text",
      barClass: "bg-primary",
    };
  }
  return {
    label: "Needs Review",
    badgeClass: "border-warning-border bg-warning-soft text-warning-text",
    barClass: "bg-warning",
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
          className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-colors duration-200 ease-(--ease-color) sm:p-6"
        >
          <div className="space-y-2.5">
            <h2
              id="results-summary-heading"
              className="text-lg font-semibold tracking-tight text-balance text-foreground sm:text-xl"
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
              <span className="rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-xs font-medium text-foreground-muted">
                {quiz.targetRole}
              </span>
              <span className="rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-xs font-medium text-foreground-muted">
                {quiz.difficulty}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-surface-secondary px-4 py-3.5 ring-1 ring-inset ring-border">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums text-foreground">
                {percent}%
              </span>
              <span className="text-xs font-semibold tabular-nums text-foreground-muted">
                {correctCount} of {total} correct
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Assessment score percentage"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-background ring-1 ring-inset ring-border"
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
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.985]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Retake Quiz</span>
            </button>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-[background-color,color,box-shadow,transform] duration-150 ease-(--ease-out) hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.985]"
            >
              <PlusCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Create New Quiz</span>
            </button>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-border pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground-secondary">
              <Download
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-foreground-secondary"
              />
              <span>Export assessment package for HR / LMS:</span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface-secondary px-3 py-2 text-xs font-semibold text-foreground transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) hover:border-primary-soft-border hover:bg-primary-soft hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.985]"
              >
                <FileJson aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={onExportMarkdown}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface-secondary px-3 py-2 text-xs font-semibold text-foreground transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) hover:border-primary-soft-border hover:bg-primary-soft hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.985]"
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
            className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-colors duration-200 ease-(--ease-color) sm:p-6"
          >
            <div className="flex items-center gap-2 border-b border-border pb-3.5">
              <BookOpen
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-primary-text"
              />
              <h3
                id="sources-heading"
                className="text-sm font-semibold tracking-tight text-foreground"
              >
                Verified Sources &amp; References
              </h3>
            </div>
            <ul className="mt-2.5 divide-y divide-border">
              {quiz.sources.map((source, idx) => (
                <li key={`${source.url}-${idx}`}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors duration-150 ease-(--ease-color) hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium leading-snug text-primary-text break-words group-hover:underline sm:text-sm">
                        {source.title}
                      </p>
                      <p
                        translate="no"
                        className="mt-0.5 truncate text-xs text-foreground-secondary"
                      >
                        {formatHostname(source.url)}
                      </p>
                    </div>
                    <ExternalLink
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-foreground-secondary group-hover:text-primary-text"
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
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Question Breakdown
          </h3>
          <p className="text-xs font-medium tabular-nums text-foreground-secondary">
            <span className="text-success-text">{correctCount} correct</span>
            {" · "}
            <span className="text-danger-text">{incorrectCount} incorrect</span>
          </p>
        </div>

        {quiz.questions.map((q, idx) => {
          const userAnswer = answers[idx];
          const isCorrect = userAnswer === q.correctIndex;

          return (
            <article
              key={q.id}
              className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-colors duration-200 ease-(--ease-color)"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/65 px-5 py-3 sm:px-6">
                <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-foreground">
                    Question {idx + 1}
                  </span>
                  <span aria-hidden="true" className="text-foreground-secondary">
                    ·
                  </span>
                  <span className="font-medium text-foreground-secondary">
                    {q.category}
                  </span>
                </div>

                {isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-success-border bg-success-soft px-2.5 py-1 text-xs font-semibold text-success-text">
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-success"
                    />
                    <span>Correct</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-danger-border bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger-text">
                    <XCircle
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-danger"
                    />
                    <span>Incorrect</span>
                  </span>
                )}
              </div>

              <div className="p-5 sm:p-6">
                <h4 className="text-base font-semibold leading-relaxed text-pretty text-foreground">
                  {q.question}
                </h4>

                <ul className="mt-4 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrectOption = optIdx === q.correctIndex;
                    const isUserPick = optIdx === userAnswer;
                    const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                    let rowStyle =
                      "bg-surface-secondary/70 text-foreground-muted";
                    let badgeStyle =
                      "border border-border-strong bg-surface text-foreground";

                    if (isCorrectOption) {
                      rowStyle =
                        "border border-success-border bg-success-soft text-foreground";
                      badgeStyle =
                        "border border-success-solid bg-success-solid text-success-solid-fg";
                    } else if (isUserPick && !isCorrectOption) {
                      rowStyle =
                        "border border-danger-border bg-danger-soft text-foreground";
                      badgeStyle =
                        "border border-danger-solid bg-danger-solid text-danger-solid-fg";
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
                          <span className="inline-flex shrink-0 items-center gap-1 self-start rounded bg-success-soft-strong px-2 py-0.5 text-xs font-semibold text-success-text sm:self-center">
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-success"
                            />
                            <span>
                              {isUserPick
                                ? "Your Answer · Correct"
                                : "Correct Answer"}
                            </span>
                          </span>
                        )}

                        {isUserPick && !isCorrectOption && (
                          <span className="inline-flex shrink-0 items-center gap-1 self-start rounded bg-danger-soft-strong px-2 py-0.5 text-xs font-semibold text-danger-text sm:self-center">
                            <XCircle
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-danger"
                            />
                            <span>Your Answer</span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="border-t border-border bg-surface-secondary/50 px-5 py-4 sm:px-6">
                <p className="text-xs font-semibold text-foreground">
                  Explanation
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground-secondary">
                  {q.explanation}
                </p>
                {q.sourceUrl && (
                  <div className="mt-3">
                    <a
                      href={q.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-primary-text transition-[background-color,border-color,color] duration-150 ease-(--ease-color) hover:border-primary-soft-border hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface"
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
