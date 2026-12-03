import { NextResponse } from "next/server";
import { QuizInputSchema } from "@/lib/schema";
import { generateQuiz } from "@/lib/quiz-engine";

export const maxDuration = 60;

function isRateLimitError(err: unknown): boolean {
  if (typeof err === "object" && err !== null) {
    const record = err as Record<string, unknown>;
    if (record.status === 429 || record.code === 429) {
      return true;
    }
  }
  const message = err instanceof Error ? err.message : String(err);
  return (
    message.includes("429") ||
    message.toUpperCase().includes("RESOURCE_EXHAUSTED")
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = QuizInputSchema.safeParse(body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join(".") || "input",
      message: issue.message,
    }));
    return NextResponse.json(
      {
        error: `Validation failed: ${details
          .map((d) => `${d.path}: ${d.message}`)
          .join("; ")}`,
        details,
      },
      { status: 400 },
    );
  }

  try {
    const result = await generateQuiz(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (isRateLimitError(err)) {
      return NextResponse.json(
        {
          error:
            "AI rate limit or quota exceeded. Please wait a moment and try again.",
        },
        { status: 429 },
      );
    }

    const message =
      err instanceof Error ? err.message : "Failed to generate quiz.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
