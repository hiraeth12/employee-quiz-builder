"use client";

import {
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileJson,
  FileText,
} from "lucide-react";
import type { QuizSuccessResponse } from "@/lib/schema";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

interface QuizBuilderReviewProps {
  quiz: QuizSuccessResponse;
  onExportJson: () => void;
  onExportMarkdown: () => void;
}

function formatHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Reference";
  }
}

export function QuizBuilderReview({
  quiz,
  onExportJson,
  onExportMarkdown,
}: QuizBuilderReviewProps) {
  const total = quiz.questions.length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
      <aside
        aria-label="Assessment overview, exports, and sources"
        className="space-y-5 lg:sticky lg:top-24 lg:col-span-4"
      >
        <section
          aria-labelledby="builder-review-heading"
          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="space-y-2.5">
            <h2
              id="builder-review-heading"
              className="text-lg font-semibold tracking-tight text-balance text-slate-900 sm:text-xl"
            >
              {quiz.quizTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              {quiz.summary}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="rounded-md border border-blue-200/90 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                {quiz.targetRole}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {quiz.difficulty}
              </span>
              <span
                translate="no"
                className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase text-slate-700"
              >
                {quiz.language}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium tabular-nums text-slate-700">
                {total} {total === 1 ? "question" : "questions"}
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-slate-200/80 pt-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Download
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-blue-700"
                />
                <span>Export Assessment Package</span>
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Download structured JSON or Markdown for HR &amp; L&amp;D LMS
                import.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-[background-color,box-shadow,transform] duration-150 ease-(--ease-out) hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1 active:scale-[0.985]"
              >
                <FileJson aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={onExportMarkdown}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1 active:scale-[0.985]"
              >
                <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Export Markdown</span>
              </button>
            </div>
          </div>
        </section>

        {quiz.sources.length > 0 && (
          <section
            aria-labelledby="builder-sources-heading"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
          >
            <div className="flex items-center gap-2 border-b border-slate-200/80 pb-3.5">
              <BookOpen
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-blue-700"
              />
              <h3
                id="builder-sources-heading"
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
        aria-labelledby="answer-key-heading"
        className="space-y-4 lg:col-span-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h3
            id="answer-key-heading"
            className="text-base font-semibold tracking-tight text-slate-900"
          >
            Answer Key &amp; Explanations
          </h3>
          <p className="text-xs font-medium tabular-nums text-slate-600">
            All {total} questions with verified answers
          </p>
        </div>

        {quiz.questions.map((q, idx) => {
          const correctLetter =
            OPTION_LETTERS[q.correctIndex] ?? String(q.correctIndex + 1);

          return (
            <article
              key={q.id}
              className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/70 px-5 py-3 sm:px-6">
                <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-slate-800">
                    Question {idx + 1} of {total}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-slate-700">
                    {q.category}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                  <CheckCircle2
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                  />
                  <span>Answer: {correctLetter}</span>
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <h4 className="text-base font-semibold leading-relaxed text-pretty text-slate-900">
                  {q.question}
                </h4>

                <ul className="mt-4 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrectOption = optIdx === q.correctIndex;
                    const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                    return (
                      <li
                        key={optIdx}
                        className={`flex flex-col gap-2 rounded-xl px-3.5 py-3 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-3 ${
                          isCorrectOption
                            ? "border border-emerald-300 bg-emerald-50/80 text-emerald-950"
                            : "bg-slate-50/80 text-slate-700"
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <span
                            aria-hidden="true"
                            translate="no"
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                              isCorrectOption
                                ? "border-emerald-700 bg-emerald-700 text-white"
                                : "border-slate-300 bg-white text-slate-700"
                            }`}
                          >
                            {letter}
                          </span>
                          <span
                            className={`min-w-0 flex-1 leading-relaxed break-words ${
                              isCorrectOption ? "font-medium" : ""
                            }`}
                          >
                            {opt}
                          </span>
                        </div>

                        {isCorrectOption && (
                          <span className="inline-flex shrink-0 items-center gap-1 self-start rounded bg-emerald-100/90 px-2 py-0.5 text-xs font-semibold text-emerald-900 sm:self-center">
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-emerald-800"
                            />
                            <span>Correct Answer</span>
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
                      <span>
                        Verified source ({formatHostname(q.sourceUrl)})
                      </span>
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
