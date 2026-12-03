import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import {
  QuizInputSchema,
  QuizResponseSchema,
  type QuizInput,
  type QuizResponse,
} from "./schema";
import { searchTopicContext, type SearchResult } from "./tavily";

const DEFAULT_MODEL = "gemini-3.1-flash-lite";

function formatSearchContext(results: SearchResult[]): string {
  if (results.length === 0) {
    return "No live search results available.";
  }

  return results
    .map(
      (item, index) =>
        `[${index + 1}] Title: ${item.title}\nURL: ${item.url}\nSnippet: ${item.content}`,
    )
    .join("\n\n");
}

function renderPrompt(input: QuizInput, searchContext: string): string {
  const templatePath = path.join(process.cwd(), "prompts", "quiz-generator.md");
  const template = fs.readFileSync(templatePath, "utf-8");

  return template
    .replaceAll("{{topic}}", input.topic)
    .replaceAll("{{targetRole}}", input.targetRole)
    .replaceAll("{{difficulty}}", input.difficulty)
    .replaceAll("{{questionCount}}", String(input.questionCount))
    .replaceAll("{{language}}", input.language)
    .replaceAll("{{searchContext}}", searchContext);
}

export function extractJson(text: string): unknown {
  let cleaned = text.trim();

  // Strip markdown code fences if present (e.g. ```json ... ``` or ``` ... ```)
  const fenceMatch = cleaned.match(
    /^```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```$/i,
  );
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback: extract outermost JSON object if stray prose surrounds it
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const candidate = cleaned.slice(firstBrace, lastBrace + 1);
      return JSON.parse(candidate);
    }
    throw new Error(
      `Failed to parse JSON from model output: ${cleaned.slice(0, 200)}`,
    );
  }
}

function parseAndValidate(
  rawText: string,
):
  | { success: true; data: QuizResponse }
  | { success: false; errorDetails: string } {
  let parsedJson: unknown;
  try {
    parsedJson = extractJson(rawText);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      errorDetails: `JSON Parse Error: ${message}`,
    };
  }

  const result = QuizResponseSchema.safeParse(parsedJson);
  if (!result.success) {
    return {
      success: false,
      errorDetails: `Zod Validation Error:\n${JSON.stringify(result.error.issues, null, 2)}`,
    };
  }

  return { success: true, data: result.data };
}

export function sanitizeSources(
  result: QuizResponse,
  verifiedUrls: Set<string>,
  verifiedSourceMap?: Map<string, string>,
): QuizResponse {
  if (result.status !== "success") {
    return result;
  }

  const seenUrls = new Set<string>();
  const sanitizedSources: Array<{ title: string; url: string }> = [];

  for (const source of result.sources) {
    if (!verifiedUrls.has(source.url) || seenUrls.has(source.url)) {
      continue;
    }
    seenUrls.add(source.url);
    sanitizedSources.push({
      title:
        source.title.trim() ||
        verifiedSourceMap?.get(source.url) ||
        source.url,
      url: source.url,
    });
  }

  const sanitizedQuestions = result.questions.map((question) => {
    if (question.sourceUrl && verifiedUrls.has(question.sourceUrl)) {
      if (!seenUrls.has(question.sourceUrl)) {
        seenUrls.add(question.sourceUrl);
        sanitizedSources.push({
          title:
            verifiedSourceMap?.get(question.sourceUrl) || question.sourceUrl,
          url: question.sourceUrl,
        });
      }
      return question;
    }
    return {
      ...question,
      sourceUrl: null,
    };
  });

  return {
    ...result,
    sources: sanitizedSources,
    questions: sanitizedQuestions,
  };
}

export async function generateQuiz(rawInput: QuizInput): Promise<QuizResponse> {
  const input = QuizInputSchema.parse(rawInput);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY environment variable. Please set GEMINI_API_KEY in .env or .env.local.",
    );
  }

  const searchResults = await searchTopicContext(input.topic, input.language);
  const verifiedUrls = new Set(searchResults.map((r) => r.url));
  const verifiedSourceMap = new Map(
    searchResults.map((r) => [r.url, r.title]),
  );
  const searchContext = formatSearchContext(searchResults);

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const ai = new GoogleGenAI({ apiKey });
  const prompt = renderPrompt(input, searchContext);

  const firstResponse = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const firstText = firstResponse.text ?? "";
  const firstAttempt = parseAndValidate(firstText);

  if (firstAttempt.success) {
    return sanitizeSources(firstAttempt.data, verifiedUrls, verifiedSourceMap);
  }

  // Perform 1 automatic self-repair retry
  const repairPrompt = [
    "Your previous response failed JSON/schema validation.",
    "Fix ALL issues below and return ONLY valid raw JSON matching the required schema (no markdown fences, no commentary).",
    "",
    "Validation error details:",
    firstAttempt.errorDetails,
    "",
    "Your previous output:",
    firstText,
  ].join("\n");

  const retryResponse = await ai.models.generateContent({
    model,
    contents: repairPrompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const retryText = retryResponse.text ?? "";
  const retryAttempt = parseAndValidate(retryText);

  if (retryAttempt.success) {
    return sanitizeSources(retryAttempt.data, verifiedUrls, verifiedSourceMap);
  }

  throw new Error(
    `Quiz generation failed after self-repair retry.\nInitial error: ${firstAttempt.errorDetails}\nRetry error: ${retryAttempt.errorDetails}`,
  );
}
