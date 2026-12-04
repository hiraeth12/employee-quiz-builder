"use client";

import { useRef, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Globe,
  Hash,
  Loader2,
  SlidersHorizontal,
  Users,
  XCircle,
} from "lucide-react";
import type { QuizInput, QuizRejectedResponse } from "@/lib/schema";
import GlideSelect from "@/components/ui/glide-select";
import NumberFlow from "@number-flow/react";
import { motion, MotionConfig } from "motion/react";

interface QuickPreset {
  topic: string;
  language: QuizInput["language"];
  targetRole: QuizInput["targetRole"];
  difficulty: QuizInput["difficulty"];
}

const QUICK_PRESETS: QuickPreset[] = [
  {
    topic: "Property Market updates in Jakarta",
    language: "en",
    targetRole: "General Employee",
    difficulty: "Intermediate",
  },
  {
    topic: "Top skills of a property agent in 2025",
    language: "en",
    targetRole: "Sales Agent",
    difficulty: "Beginner",
  },
  {
    topic: "Proses dan biaya KPR Takeover di Indonesia",
    language: "id",
    targetRole: "Sales Agent",
    difficulty: "Advanced",
  },
];

const TARGET_ROLES: QuizInput["targetRole"][] = [
  "Sales Agent",
  "Marketing",
  "Customer Service",
  "General Employee",
];

const DIFFICULTIES: QuizInput["difficulty"][] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

const roleOptions = TARGET_ROLES.map((role) => ({ value: role, label: role }));

const LANGUAGE_OPTIONS: {
  value: QuizInput["language"];
  label: string;
  badge: string;
}[] = [
  { value: "en", label: "English", badge: "EN" },
  { value: "id", label: "Bahasa", badge: "ID" },
];

const SEGMENT_INDICATOR_TRANSITION = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.7,
} as const;

interface QuizGeneratorFormProps {
  input: QuizInput;
  isLoading: boolean;
  apiError: string | null;
  rejected: QuizRejectedResponse | null;
  onChange: (next: QuizInput) => void;
  onSubmit: () => void;
  onClearRejection: () => void;
}

export function QuizGeneratorForm({
  input,
  isLoading,
  apiError,
  rejected,
  onChange,
  onSubmit,
  onClearRejection,
}: QuizGeneratorFormProps) {
  const topicInputRef = useRef<HTMLInputElement>(null);

  const trimmedLength = input.topic.trim().length;
  const hasLengthError = trimmedLength > 0 && trimmedLength < 3;
  const canSubmit = !isLoading && trimmedLength >= 3 && trimmedLength <= 150;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (canSubmit) {
      onSubmit();
      return;
    }
    topicInputRef.current?.focus();
  };

  const applyPreset = (preset: QuickPreset) => {
    onClearRejection();
    onChange({
      ...input,
      topic: preset.topic,
      language: preset.language,
      targetRole: preset.targetRole,
      difficulty: preset.difficulty,
    });
  };

  const applySuggestedTopic = (topic: string) => {
    onClearRejection();
    onChange({
      ...input,
      topic,
    });
    topicInputRef.current?.focus();
  };

  const activeLanguageLabel =
    LANGUAGE_OPTIONS.find((opt) => opt.value === input.language)?.label ??
    "English";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
      <section
        aria-labelledby="configure-quiz-heading"
        className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-colors duration-200 ease-(--ease-color) sm:p-8 lg:col-span-8"
      >
        <div className="border-b border-border pb-5">
          <h2
            id="configure-quiz-heading"
            className="text-xl font-semibold tracking-tight text-balance text-foreground sm:text-2xl"
          >
            Configure Employee Quiz
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-foreground-secondary">
            Build a role-specific multiple-choice assessment grounded in
            Indonesian and Southeast Asian real estate knowledge.
          </p>
        </div>

        {rejected && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-warning-border bg-warning-soft p-4 text-warning-text-strong sm:p-5"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 text-warning-text"
              />
              <div className="min-w-0 flex-1 space-y-3.5">
                <div>
                  <h3 className="text-sm font-semibold text-warning-text-strong">
                    Topic Outside 99 Group L&amp;D Scope
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-warning-text">
                    {rejected.reason}
                  </p>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold text-warning-text">
                    Select a relevant real estate topic instead:
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {rejected.suggestedTopics.map((suggested) => (
                      <button
                        key={suggested}
                        type="button"
                        onClick={() => applySuggestedTopic(suggested)}
                        className="inline-flex min-h-11 items-center justify-between gap-2 rounded-lg border border-warning-border bg-surface px-3.5 py-2.5 text-left text-xs font-medium text-foreground transition-[background-color,border-color,transform] duration-150 ease-(--ease-out) hover:border-warning hover:bg-warning-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.99] sm:text-sm"
                      >
                        <span className="min-w-0 break-words">{suggested}</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-warning-text"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {apiError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger-text-strong"
          >
            <XCircle
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-danger-text"
            />
            <div className="min-w-0">
              <p className="font-semibold text-danger-text-strong">
                Unable to generate quiz
              </p>
              <p className="mt-1 leading-relaxed text-danger-text">
                {apiError}
              </p>
              <p className="mt-1.5 text-xs text-danger-text">
                Verify your connection or refine the topic, then submit again.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="quiz-topic"
                className="block text-sm font-medium text-foreground"
              >
                Quiz Topic
              </label>
              <span
                id="topic-counter"
                className="text-xs font-medium tabular-nums text-foreground-secondary"
              >
                <NumberFlow
                  value={input.topic.length}
                  suffix=" / 150"
                  spinTiming={{
                    duration: 400,
                    easing: "ease-out",
                  }}
                  opacityTiming={{
                    duration: 200,
                    easing: "ease-out",
                  }}
                />
              </span>
            </div>
            <input
              ref={topicInputRef}
              id="quiz-topic"
              name="topic"
              type="text"
              autoComplete="off"
              value={input.topic}
              maxLength={150}
              disabled={isLoading}
              aria-invalid={hasLengthError}
              aria-describedby={
                hasLengthError ? "topic-error topic-counter" : "topic-counter"
              }
              onChange={(e) => onChange({ ...input, topic: e.target.value })}
              placeholder="e.g., Property market updates in Jakarta…"
              className="mt-2 min-h-12 w-full rounded-xl border border-border-strong bg-surface px-4 py-3 text-sm text-foreground placeholder:text-foreground-secondary transition-[background-color,border-color,box-shadow,color] duration-150 ease-(--ease-color) hover:border-foreground-secondary focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20 disabled:bg-surface-secondary disabled:text-foreground-secondary"
            />
            {hasLengthError && (
              <p
                id="topic-error"
                role="status"
                aria-live="polite"
                className="mt-1.5 text-xs font-medium text-danger-text"
              >
                Enter at least 3 characters to generate a quiz.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-border pt-6 md:grid-cols-2">
            <div className="min-w-0">
              <div className="flex min-h-6 items-center">
                <label
                  htmlFor="target-role"
                  className="flex items-center gap-1.5 text-sm font-medium text-foreground"
                >
                  <Users
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-foreground-secondary"
                  />
                  Target Role
                </label>
              </div>
              <div className="mt-2">
                <GlideSelect
                  id="target-role"
                  options={roleOptions}
                  value={input.targetRole}
                  onChange={(value) =>
                    onChange({
                      ...input,
                      targetRole: value as QuizInput["targetRole"],
                    })
                  }
                  disabled={isLoading}
                  ariaLabel="Target role"
                  surfaceColor="var(--surface)"
                  accentColor="var(--primary)"
                  highlightColor="var(--surface-secondary)"
                  textColor="var(--foreground)"
                  size="lg"
                  radius={12}
                  placement="bottom"
                  align="left"
                  className="block w-full"
                  triggerClassName="flex w-full justify-between rounded-xl border border-border-strong px-3.5 text-sm font-medium hover:border-foreground-secondary focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                />
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex min-h-6 items-center justify-between gap-2">
                <label
                  htmlFor="question-count"
                  className="flex items-center gap-1.5 text-sm font-medium text-foreground"
                >
                  <Hash
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-foreground-secondary"
                  />
                  Question Count
                </label>
                <span className="shrink-0 rounded-md border border-primary-soft-border bg-primary-soft px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary-text">
                  <NumberFlow
                    value={input.questionCount}
                    suffix=" questions"
                    spinTiming={{
                      duration: 400,
                      easing: "ease-out",
                    }}
                    opacityTiming={{
                      duration: 200,
                      easing: "ease-out",
                    }}
                  />
                </span>
              </div>
              <div className="mt-2 flex h-11 items-center gap-3 rounded-xl border border-border bg-surface-secondary/70 px-3.5">
                <span
                  aria-hidden="true"
                  className="text-xs font-semibold tabular-nums text-foreground-secondary"
                >
                  3
                </span>
                <input
                  id="question-count"
                  name="questionCount"
                  type="range"
                  min={3}
                  max={10}
                  step={1}
                  disabled={isLoading}
                  value={input.questionCount}
                  aria-valuetext={`${input.questionCount} questions`}
                  onChange={(e) =>
                    onChange({
                      ...input,
                      questionCount: Number(e.target.value),
                    })
                  }
                  className="h-full w-full accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-50"
                />
                <span
                  aria-hidden="true"
                  className="text-xs font-semibold tabular-nums text-foreground-secondary"
                >
                  10
                </span>
              </div>
            </div>

            <MotionConfig reducedMotion="user">
              <fieldset className="min-w-0">
                <legend className="flex min-h-6 items-center gap-1.5 text-sm font-medium text-foreground">
                  <Globe
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-foreground-secondary"
                  />
                  Language
                </legend>
                <div className="relative mt-2 grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-secondary p-1">
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = input.language === opt.value;
                    return (
                      <motion.button
                        key={opt.value}
                        type="button"
                        disabled={isLoading}
                        aria-pressed={active}
                        onClick={() =>
                          onChange({ ...input, language: opt.value })
                        }
                        className={`relative inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-[color,transform] duration-150 ease-(--ease-out) focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.985] motion-reduce:active:scale-100 disabled:opacity-50 disabled:active:scale-100 sm:px-3 sm:text-sm lg:text-xs xl:text-sm ${
                          active
                            ? "text-primary-text"
                            : "text-foreground-muted hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="language-active-indicator"
                            aria-hidden="true"
                            transition={SEGMENT_INDICATOR_TRANSITION}
                            className="pointer-events-none absolute inset-0 rounded-lg bg-surface shadow-2xs ring-1 ring-border-strong"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                        <span
                          translate="no"
                          className={`relative z-10 rounded px-1.5 py-0.5 text-[11px] font-bold transition-colors duration-150 ease-(--ease-color) ${
                            active
                              ? "bg-primary-soft text-primary-text"
                              : "bg-background text-foreground-secondary ring-1 ring-inset ring-border"
                          }`}
                        >
                          {opt.badge}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="min-w-0">
                <legend className="flex min-h-6 items-center gap-1.5 text-sm font-medium text-foreground">
                  <SlidersHorizontal
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-foreground-secondary"
                  />
                  Difficulty
                </legend>
                <div className="relative mt-2 grid grid-cols-3 gap-1 rounded-xl border border-border bg-surface-secondary p-1">
                  {DIFFICULTIES.map((level) => {
                    const active = input.difficulty === level;
                    return (
                      <motion.button
                        key={level}
                        type="button"
                        disabled={isLoading}
                        aria-pressed={active}
                        onClick={() =>
                          onChange({ ...input, difficulty: level })
                        }
                        className={`relative inline-flex min-h-11 items-center justify-center rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-[color,transform] duration-150 ease-(--ease-out) focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.985] motion-reduce:active:scale-100 disabled:opacity-50 disabled:active:scale-100 sm:text-sm lg:px-1.5 lg:text-xs xl:px-2.5 xl:text-sm ${
                          active
                            ? "text-primary-text"
                            : "text-foreground-muted hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="difficulty-active-indicator"
                            aria-hidden="true"
                            transition={SEGMENT_INDICATOR_TRANSITION}
                            className="pointer-events-none absolute inset-0 rounded-lg bg-surface shadow-2xs ring-1 ring-border-strong"
                          />
                        )}
                        <span className="relative z-10">{level}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </fieldset>
            </MotionConfig>
          </div>

          <div className="border-t border-border pt-5">
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-transparent bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-xs transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-(--ease-out) hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-[0.99] disabled:border-border disabled:bg-surface-secondary disabled:text-foreground-secondary disabled:shadow-none disabled:active:scale-100"
            >
              {isLoading ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 animate-spin"
                  />
                  <span>Generating tailored quiz…</span>
                </>
              ) : (
                <>
                  <span>Generate Quiz</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </>
              )}
            </button>

            <div aria-live="polite" className="mt-3 empty:mt-0">
              {isLoading && (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-primary-soft-border bg-primary-soft px-3.5 py-2.5 text-center text-xs text-foreground">
                  <span>
                    Researching real estate context and drafting{" "}
                    <strong className="font-semibold tabular-nums">
                      {input.questionCount}
                    </strong>{" "}
                    {input.difficulty.toLowerCase()} questions for{" "}
                    <strong className="font-semibold">{input.targetRole}</strong>
                    . Usually takes 5 to 15 seconds.
                  </span>
                </div>
              )}
            </div>
          </div>
        </form>
      </section>

      <aside
        aria-label="Quick presets and live configuration"
        className="space-y-4 lg:sticky lg:top-24 lg:col-span-4"
      >
        <section
          aria-labelledby="quick-presets-heading"
          className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-colors duration-200 ease-(--ease-color) sm:p-6"
        >
          <h3
            id="quick-presets-heading"
            className="text-base font-semibold leading-snug tracking-tight text-foreground"
          >
            Quick Presets
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-foreground-secondary">
            Select a ready-made real estate scenario to populate topic, role,
            difficulty, and language in one click.
          </p>

          <div className="mt-3.5 space-y-2">
            {QUICK_PRESETS.map((preset) => {
              const isSelected =
                input.topic === preset.topic &&
                input.language === preset.language &&
                input.targetRole === preset.targetRole &&
                input.difficulty === preset.difficulty;

              return (
                <button
                  key={preset.topic}
                  type="button"
                  disabled={isLoading}
                  aria-pressed={isSelected}
                  onClick={() => applyPreset(preset)}
                  className={`flex min-h-[4.25rem] w-full flex-col justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-left transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.99] disabled:opacity-50 disabled:active:scale-100 ${
                    isSelected
                      ? "border-primary bg-primary-soft text-foreground"
                      : "border-border bg-surface-secondary/65 text-foreground hover:border-border-strong hover:bg-surface-secondary"
                  }`}
                >
                  <span className="text-sm font-semibold leading-snug text-foreground break-words">
                    {preset.topic}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      translate="no"
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold leading-none uppercase tracking-wide ${
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-surface text-foreground-secondary ring-1 ring-inset ring-border"
                      }`}
                    >
                      {preset.language}
                    </span>
                    <span
                      className={
                        isSelected
                          ? "text-primary-text"
                          : "text-foreground-secondary"
                      }
                    >
                      {preset.targetRole} · {preset.difficulty}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="config-summary-heading"
          className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-colors duration-200 ease-(--ease-color) sm:p-6"
        >
          <h3
            id="config-summary-heading"
            className="text-base font-semibold leading-snug tracking-tight text-foreground"
          >
            Assessment Summary
          </h3>
          <dl className="mt-3 divide-y divide-border text-xs">
            <div className="flex items-baseline justify-between gap-4 py-2 first:pt-0">
              <dt className="shrink-0 text-foreground-secondary">Target Role</dt>
              <dd className="text-right font-medium text-foreground">
                {input.targetRole}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2">
              <dt className="shrink-0 text-foreground-secondary">Difficulty</dt>
              <dd className="text-right font-medium text-foreground">
                {input.difficulty}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2">
              <dt className="shrink-0 text-foreground-secondary">Language</dt>
              <dd className="text-right font-medium text-foreground">
                {activeLanguageLabel} ({input.language.toUpperCase()})
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2">
              <dt className="shrink-0 text-foreground-secondary">
                Question Count
              </dt>
              <dd className="text-right font-medium tabular-nums text-foreground">
                {input.questionCount} questions
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 pt-2">
              <dt className="shrink-0 text-foreground-secondary">
                Topic Status
              </dt>
              <dd
                className={`text-right font-medium ${
                  canSubmit
                    ? "text-success-text"
                    : "text-foreground-secondary"
                }`}
              >
                {canSubmit ? "Ready to generate" : "Enter 3+ characters"}
              </dd>
            </div>
          </dl>
        </section>
      </aside>
    </div>
  );
}
