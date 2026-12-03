"use client";

import type { FormEvent } from "react";
import {
  AlertTriangle,
  Globe,
  Loader2,
  Sparkles,
  Users,
  SlidersHorizontal,
  Hash,
  XCircle,
} from "lucide-react";
import type { QuizInput, QuizRejectedResponse } from "@/lib/schema";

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
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isLoading && input.topic.trim().length >= 3) {
      onSubmit();
    }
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
  };

  const trimmedLength = input.topic.trim().length;
  const canSubmit = !isLoading && trimmedLength >= 3 && trimmedLength <= 150;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Configure Employee Quiz
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Generate a role-tailored multiple-choice quiz grounded in Indonesian
            &amp; Southeast Asian real estate knowledge.
          </p>
        </div>

        {rejected && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-amber-900">
                    Topic Outside 99 Group L&amp;D Scope
                  </h3>
                  <p className="mt-1 text-sm text-amber-800">
                    {rejected.reason}
                  </p>
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-amber-700">
                    Try one of these suggested topics:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {rejected.suggestedTopics.map((suggested) => (
                      <button
                        key={suggested}
                        type="button"
                        onClick={() => applySuggestedTopic(suggested)}
                        className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-left text-xs font-medium text-amber-900 transition hover:border-amber-400 hover:bg-amber-100"
                      >
                        {suggested}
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
            className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
          >
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Unable to generate quiz</p>
              <p className="mt-0.5 text-rose-800">{apiError}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Topic Input + Quick Presets */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="quiz-topic"
                className="block text-sm font-medium text-slate-800"
              >
                Quiz Topic
              </label>
              <span className="text-xs text-slate-400">
                {input.topic.length} / 150
              </span>
            </div>
            <input
              id="quiz-topic"
              type="text"
              value={input.topic}
              maxLength={150}
              disabled={isLoading}
              onChange={(e) =>
                onChange({ ...input, topic: e.target.value })
              }
              placeholder="e.g., Property Market updates in Jakarta"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:cursor-not-allowed disabled:bg-slate-50"
            />
            {trimmedLength > 0 && trimmedLength < 3 && (
              <p className="mt-1.5 text-xs text-rose-600">
                Please enter at least 3 characters.
              </p>
            )}

            <div className="mt-3">
              <span className="text-xs font-medium text-slate-500">
                Quick presets:
              </span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.topic}
                    type="button"
                    disabled={isLoading}
                    onClick={() => applyPreset(preset)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                    {preset.topic}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Target Role & Language */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="target-role"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-800"
              >
                <Users className="h-4 w-4 text-slate-500" />
                Target Role
              </label>
              <select
                id="target-role"
                value={input.targetRole}
                disabled={isLoading}
                onChange={(e) =>
                  onChange({
                    ...input,
                    targetRole: e.target.value as QuizInput["targetRole"],
                  })
                }
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:cursor-not-allowed disabled:bg-slate-50"
              >
                {TARGET_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <Globe className="h-4 w-4 text-slate-500" />
                Language
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
                {(
                  [
                    { value: "en", label: "EN — English" },
                    { value: "id", label: "ID — Bahasa" },
                  ] as const
                ).map((opt) => {
                  const active = input.language === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isLoading}
                      onClick={() =>
                        onChange({ ...input, language: opt.value })
                      }
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200"
                          : "text-slate-600 hover:text-slate-900"
                      } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Difficulty & Question Count */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <SlidersHorizontal className="h-4 w-4 text-slate-500" />
                Difficulty
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
                {DIFFICULTIES.map((level) => {
                  const active = input.difficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      disabled={isLoading}
                      onClick={() => onChange({ ...input, difficulty: level })}
                      className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200"
                          : "text-slate-600 hover:text-slate-900"
                      } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="question-count"
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-800"
                >
                  <Hash className="h-4 w-4 text-slate-500" />
                  Question Count
                </label>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                  {input.questionCount} questions
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-xs font-medium text-slate-400">3</span>
                <input
                  id="question-count"
                  type="range"
                  min={3}
                  max={10}
                  step={1}
                  disabled={isLoading}
                  value={input.questionCount}
                  onChange={(e) =>
                    onChange({
                      ...input,
                      questionCount: Number(e.target.value),
                    })
                  }
                  className="h-2 w-full cursor-pointer accent-blue-600 disabled:cursor-not-allowed"
                />
                <span className="text-xs font-medium text-slate-400">10</span>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating tailored quiz...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Quiz
                </>
              )}
            </button>
            {isLoading && (
              <p className="mt-2.5 text-center text-xs text-slate-500">
                Crafting role-relevant questions and explanations. This usually
                takes 5–15 seconds.
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
