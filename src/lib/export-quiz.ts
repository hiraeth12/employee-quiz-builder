import type { QuizSuccessResponse } from "./schema";

const OPTION_LABELS = ["A", "B", "C", "D"] as const;

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "quiz"
  );
}

export function buildQuizMarkdown(quiz: QuizSuccessResponse): string {
  const lines: string[] = [
    `# ${quiz.quizTitle}`,
    "",
    quiz.summary,
    "",
    `- **Target Role:** ${quiz.targetRole}`,
    `- **Difficulty:** ${quiz.difficulty}`,
    `- **Language:** ${quiz.language.toUpperCase()}`,
    `- **Questions:** ${quiz.questions.length}`,
    "",
    "---",
    "",
    "## Questions",
    "",
  ];

  quiz.questions.forEach((q, idx) => {
    lines.push(`### ${idx + 1}. ${q.question}`);
    lines.push("");
    lines.push(`*Category: ${q.category}*`);
    lines.push("");

    q.options.forEach((option, optIdx) => {
      const label = OPTION_LABELS[optIdx] ?? String(optIdx + 1);
      lines.push(`- **${label}.** ${option}`);
    });

    const correctLabel = OPTION_LABELS[q.correctIndex] ?? String(q.correctIndex + 1);
    const correctOption = q.options[q.correctIndex] ?? "";
    lines.push("");
    lines.push(`> **Correct Answer:** ${correctLabel}. ${correctOption}`);
    lines.push(`> **Explanation:** ${q.explanation}`);
    if (q.sourceUrl) {
      lines.push(`> **Source:** ${q.sourceUrl}`);
    }
    lines.push("");
  });

  if (quiz.sources.length > 0) {
    lines.push("---");
    lines.push("");
    lines.push("## Sources");
    lines.push("");
    quiz.sources.forEach((source) => {
      lines.push(`- [${source.title}](${source.url})`);
    });
    lines.push("");
  }

  return lines.join("\n");
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportQuizAsJson(quiz: QuizSuccessResponse): void {
  const filename = `${slugify(quiz.quizTitle)}.json`;
  triggerDownload(
    JSON.stringify(quiz, null, 2),
    filename,
    "application/json;charset=utf-8",
  );
}

export function exportQuizAsMarkdown(quiz: QuizSuccessResponse): void {
  const filename = `${slugify(quiz.quizTitle)}.md`;
  triggerDownload(
    buildQuizMarkdown(quiz),
    filename,
    "text/markdown;charset=utf-8",
  );
}
