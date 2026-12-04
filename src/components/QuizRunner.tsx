"use client";

import { useRef, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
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
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentIndex];
  const selectedOption = answers[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const remainingCount = totalQuestions - answeredCount;
  const allAnswered = answeredCount === totalQuestions;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;
  const progressPercent = Math.round(
    ((currentIndex + 1) / totalQuestions) * 100,
  );
  const progressScale = (currentIndex + 1) / totalQuestions;
  const questionHeadingId = `question-stem-${currentQuestion.id}`;

  const handleOptionKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    optIdx: number,
  ) => {
    const count = currentQuestion.options.length;
    let nextIdx: number | null = null;

    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIdx = (optIdx + 1) % count;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIdx = (optIdx - 1 + count) % count;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      onSelectAnswer(currentIndex, nextIdx);
      optionRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
      <aside
        aria-label="Quiz progress and question navigator"
        className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-colors duration-200 ease-(--ease-color) sm:p-6 lg:sticky lg:top-24 lg:col-span-4"
      >
        <h2
          id="runner-quiz-title"
          className="text-lg font-semibold tracking-tight text-balance text-foreground sm:text-xl"
        >
          {quiz.quizTitle}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground-secondary">
          {quiz.summary}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-primary-soft-border bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-text">
            {quiz.targetRole}
          </span>
          <span className="rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-xs font-medium text-foreground-muted">
            {quiz.difficulty}
          </span>
          <span
            translate="no"
            className="rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-xs font-semibold uppercase text-foreground-muted"
          >
            {quiz.language}
          </span>
        </div>

        <div className="mt-5 border-t border-border pt-4">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-foreground-secondary">
            <span className="tabular-nums">
              Question{" "}
              <strong className="font-semibold text-foreground">
                {currentIndex + 1}
              </strong>{" "}
              of {totalQuestions}
            </span>
            <span className="tabular-nums text-foreground-secondary">
              {answeredCount} of {totalQuestions} answered
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Question position progress"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-secondary"
          >
            <div
              className="h-full w-full origin-left rounded-full bg-primary transition-transform duration-300 ease-(--ease-out)"
              style={{ transform: `scaleX(${progressScale})` }}
            />
          </div>

          <nav aria-label="Jump to question" className="mt-4">
            <ol className="flex flex-wrap gap-2">
              {quiz.questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = answers[idx] !== undefined;
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(idx)}
                      aria-current={isCurrent ? "step" : undefined}
                      aria-label={`Question ${idx + 1}${isCurrent ? ", current" : ""}${isAnswered ? ", answered" : ", unanswered"}`}
                      className={`inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg border px-2.5 text-xs font-semibold tabular-nums transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-(--ease-out) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.97] ${
                        isCurrent
                          ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                          : isAnswered
                            ? "border-primary-soft-border bg-primary-soft text-primary-text hover:bg-primary-soft-hover"
                            : "border-border bg-surface-secondary/70 text-foreground hover:border-border-strong hover:bg-surface-secondary"
                      }`}
                    >
                      <span>{idx + 1}</span>
                      {isAnswered && !isCurrent && (
                        <Check
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-primary-text"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </aside>

      <section
        aria-labelledby={questionHeadingId}
        className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-colors duration-200 ease-(--ease-color) sm:p-8 lg:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
          <span className="text-xs font-semibold tabular-nums text-foreground-secondary">
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          <span className="rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-xs font-medium text-foreground-muted">
            {currentQuestion.category}
          </span>
        </div>

        <h3
          id={questionHeadingId}
          className="mt-5 text-base font-semibold leading-relaxed text-pretty text-foreground sm:text-lg"
        >
          {currentQuestion.question}
        </h3>

        <div
          role="radiogroup"
          aria-labelledby={questionHeadingId}
          className="mt-5 space-y-2.5"
        >
          {currentQuestion.options.map((option, optIdx) => {
            const isSelected = selectedOption === optIdx;
            const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);
            const tabFocusable =
              selectedOption === undefined ? optIdx === 0 : isSelected;

            return (
              <button
                key={optIdx}
                ref={(el) => {
                  optionRefs.current[optIdx] = el;
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={tabFocusable ? 0 : -1}
                onKeyDown={(e) => handleOptionKeyDown(e, optIdx)}
                onClick={() => onSelectAnswer(currentIndex, optIdx)}
                className={`group flex min-h-14 w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 ease-(--ease-out) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.992] sm:p-4 ${
                  isSelected
                    ? "border-primary bg-primary-soft shadow-2xs ring-1 ring-primary/20"
                    : "border-border bg-surface hover:border-border-strong hover:bg-surface-secondary/65"
                }`}
              >
                <span
                  aria-hidden="true"
                  translate="no"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold transition-[background-color,border-color,color] duration-150 ease-(--ease-color) ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border-strong bg-surface-secondary text-foreground group-hover:bg-surface"
                  }`}
                >
                  {letter}
                </span>
                <span
                  className={`min-w-0 flex-1 pt-0.5 text-sm leading-relaxed text-foreground break-words ${
                    isSelected ? "font-medium" : ""
                  }`}
                >
                  {option}
                </span>
                {isSelected ? (
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary-text"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="mt-1 h-4 w-4 shrink-0 rounded-full border border-border-strong transition-colors duration-150 group-hover:border-foreground-secondary"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onNavigate(currentIndex - 1)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.985] disabled:border-border disabled:bg-surface-secondary disabled:text-foreground-secondary disabled:active:scale-100"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Previous</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() => onNavigate(currentIndex + 1)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-[background-color,color,box-shadow,transform] duration-150 ease-(--ease-out) hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.985]"
            >
              <span>Next Question</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </button>
          ) : (
            <div className="flex flex-col gap-1.5 sm:items-end">
              <button
                type="button"
                disabled={!allAnswered}
                onClick={onSubmitQuiz}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-transparent bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-(--ease-out) hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.985] disabled:border-border disabled:bg-surface-secondary disabled:text-foreground-secondary disabled:shadow-none disabled:active:scale-100"
              >
                <Send aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Submit Quiz</span>
              </button>
              <div aria-live="polite" className="empty:hidden">
                {!allAnswered && (
                  <p className="text-center text-xs font-medium tabular-nums text-warning-text sm:text-right">
                    Answer {remainingCount} more{" "}
                    {remainingCount === 1 ? "question" : "questions"} to submit
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
