"use client";

import { useState } from "react";
import { Check, ClipboardList, PlayCircle, PlusCircle } from "lucide-react";
import { gooeyToast } from "goey-toast";
import type {
  QuizInput,
  QuizRejectedResponse,
  QuizResponse,
  QuizSuccessResponse,
} from "@/lib/schema";
import { exportQuizAsJson, exportQuizAsMarkdown } from "@/lib/export-quiz";
import { ThemeToggle } from "./ThemeToggle";
import { QuizGeneratorForm } from "./QuizGeneratorForm";
import { QuizBuilderReview } from "./QuizBuilderReview";
import { QuizRunner } from "./QuizRunner";
import { QuizResultsDashboard } from "./QuizResultsDashboard";

type WorkspaceMode = "builder" | "employee";
type EmployeeStage = "taking" | "result";

const INITIAL_INPUT: QuizInput = {
  topic: "",
  targetRole: "General Employee",
  difficulty: "Intermediate",
  questionCount: 5,
  language: "en",
};

const STEPS = [
  { key: "configure", label: "Configure" },
  { key: "workspace", label: "Workspace" },
  { key: "score", label: "Results" },
] as const;

export function QuizBuilderApp() {
  const [input, setInput] = useState<QuizInput>(INITIAL_INPUT);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [rejected, setRejected] = useState<QuizRejectedResponse | null>(null);
  const [quiz, setQuiz] = useState<QuizSuccessResponse | null>(null);
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>("builder");
  const [employeeStage, setEmployeeStage] = useState<EmployeeStage>("taking");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeStepIndex = !quiz
    ? 0
    : workspaceMode === "employee" && employeeStage === "result"
      ? 2
      : 1;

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
        gooeyToast.error("Unable to generate quiz", {
          description: message,
        });
        return;
      }

      const quizResponse = data as QuizResponse;
      if (quizResponse.status === "rejected") {
        setRejected(quizResponse);
        gooeyToast.warning("Topic outside 99 Group L&D scope", {
          description: quizResponse.reason,
        });
        return;
      }

      setQuiz(quizResponse);
      setAnswers({});
      setCurrentIndex(0);
      setWorkspaceMode("builder");
      setEmployeeStage("taking");
      gooeyToast.success("Quiz generated successfully", {
        description: `${quizResponse.questions.length} ${quizResponse.difficulty.toLowerCase()} questions ready for ${quizResponse.targetRole}.`,
      });
      window.scrollTo({ top: 0 });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Network error while generating quiz.";
      setApiError(message);
      gooeyToast.error("Unable to generate quiz", {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportJson = () => {
    if (!quiz) return;
    exportQuizAsJson(quiz);
    gooeyToast.success("Exported quiz as JSON", {
      description: `Downloaded JSON package for "${quiz.quizTitle}".`,
    });
  };

  const handleExportMarkdown = () => {
    if (!quiz) return;
    exportQuizAsMarkdown(quiz);
    gooeyToast.success("Exported quiz as Markdown", {
      description: `Downloaded Markdown guide for "${quiz.quizTitle}".`,
    });
  };

  const handleSelectAnswer = (questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    setEmployeeStage("result");
    window.scrollTo({ top: 0 });
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setWorkspaceMode("employee");
    setEmployeeStage("taking");
    window.scrollTo({ top: 0 });
  };

  const handleCreateNew = () => {
    setQuiz(null);
    setAnswers({});
    setCurrentIndex(0);
    setApiError(null);
    setRejected(null);
    setWorkspaceMode("builder");
    setEmployeeStage("taking");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground transition-colors duration-200 ease-(--ease-color)">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-20 border-b border-border/90 bg-surface/95 backdrop-blur-xs transition-colors duration-200 ease-(--ease-color)">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2.5 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <img
              src="/logo.svg"
              alt="99 Group Logo"
              width={73}
              height={28}
              aria-hidden="true"
              translate="no"
              className="h-8 w-auto shrink-0 dark:brightness-115 sm:h-9"
            />
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
                Employee Quiz Builder
              </h1>
              <p className="truncate text-xs text-foreground-secondary">
                <span translate="no">99 Group</span>
                <span className="sm:hidden"> · L&amp;D</span>
                <span className="hidden sm:inline">
                  {" "}
                  · Learning &amp; Development
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <ThemeToggle />

            <nav aria-label="Quiz workflow stages" className="shrink-0">
              <ol className="flex items-center gap-1 sm:gap-1.5">
                {STEPS.map((step, idx) => {
                  const active = idx === activeStepIndex;
                  const completed = idx < activeStepIndex;
                  return (
                    <li key={step.key}>
                      <span
                        aria-current={active ? "step" : undefined}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium transition-[background-color,color,box-shadow] duration-150 ease-(--ease-color) sm:px-2.5 sm:py-1.5 ${
                          active
                            ? "bg-primary font-semibold text-primary-foreground"
                            : completed
                              ? "bg-success-soft text-success-text ring-1 ring-inset ring-success-border"
                              : "bg-surface-secondary text-foreground-muted"
                        }`}
                      >
                        {completed ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="sr-only">Completed: </span>
                          </>
                        ) : (
                          <span className="tabular-nums">{idx + 1}</span>
                        )}
                        <span
                          className={
                            active
                              ? "inline"
                              : "sr-only sm:not-sr-only sm:inline"
                          }
                        >
                          {step.label}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 focus:outline-none sm:px-6 sm:py-8 lg:px-8"
      >
        {!quiz ? (
          <QuizGeneratorForm
            input={input}
            isLoading={isLoading}
            apiError={apiError}
            rejected={rejected}
            onChange={setInput}
            onSubmit={handleGenerate}
            onClearRejection={() => setRejected(null)}
          />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-xs transition-colors duration-200 ease-(--ease-color) sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
              <div
                role="group"
                aria-label="Quiz workspace view mode"
                className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-secondary p-1 sm:inline-grid"
              >
                <button
                  type="button"
                  aria-pressed={workspaceMode === "builder"}
                  onClick={() => setWorkspaceMode("builder")}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-[background-color,color,box-shadow,transform] duration-150 ease-(--ease-out) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.985] sm:text-sm ${
                    workspaceMode === "builder"
                      ? "bg-surface text-primary-text shadow-2xs ring-1 ring-border-strong"
                      : "text-foreground-muted hover:text-foreground"
                  }`}
                >
                  <ClipboardList
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0"
                  />
                  <span>Builder View</span>
                </button>
                <button
                  type="button"
                  aria-pressed={workspaceMode === "employee"}
                  onClick={() => setWorkspaceMode("employee")}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-[background-color,color,box-shadow,transform] duration-150 ease-(--ease-out) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.985] sm:text-sm ${
                    workspaceMode === "employee"
                      ? "bg-surface text-primary-text shadow-2xs ring-1 ring-border-strong"
                      : "text-foreground-muted hover:text-foreground"
                  }`}
                >
                  <PlayCircle
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0"
                  />
                  <span>Employee View</span>
                </button>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <p className="hidden text-xs font-medium text-foreground-secondary lg:block">
                  <span className="tabular-nums font-semibold text-foreground">
                    {quiz.questions.length}
                  </span>{" "}
                  questions · {quiz.targetRole} · {quiz.difficulty}
                </p>
                <button
                  type="button"
                  onClick={handleCreateNew}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-[background-color,border-color,color,transform] duration-150 ease-(--ease-out) hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-surface active:scale-[0.985] sm:w-auto"
                >
                  <PlusCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>Create New Quiz</span>
                </button>
              </div>
            </div>

            {workspaceMode === "builder" && (
              <QuizBuilderReview
                quiz={quiz}
                onExportJson={handleExportJson}
                onExportMarkdown={handleExportMarkdown}
              />
            )}

            {workspaceMode === "employee" && employeeStage === "taking" && (
              <QuizRunner
                quiz={quiz}
                currentIndex={currentIndex}
                answers={answers}
                onSelectAnswer={handleSelectAnswer}
                onNavigate={setCurrentIndex}
                onSubmitQuiz={handleSubmitQuiz}
              />
            )}

            {workspaceMode === "employee" && employeeStage === "result" && (
              <QuizResultsDashboard
                quiz={quiz}
                answers={answers}
                onRetake={handleRetake}
                onCreateNew={handleCreateNew}
                onExportJson={handleExportJson}
                onExportMarkdown={handleExportMarkdown}
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-border bg-surface transition-colors duration-200 ease-(--ease-color)">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-foreground-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            <span translate="no">99 Group</span> Internal L&amp;D Assessment
            Workspace
          </span>
          <span>Indonesia &amp; Southeast Asia Real Estate Domain</span>
        </div>
      </footer>
    </div>
  );
}
