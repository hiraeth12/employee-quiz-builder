import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI, type GenerateContentResponse } from "@google/genai";
import { z } from "zod";
import {
  QuizInputSchema,
  QuizResponseSchema,
  type QuizInput,
  type QuizResponse,
} from "./schema";

const DEFAULT_MODEL = "gemini-3.1-flash-lite";

function renderPrompt(input: QuizInput): string {
  const templatePath = path.join(process.cwd(), "prompts", "quiz-generator.md");
  const template = fs.readFileSync(templatePath, "utf-8");

  return template
    .replaceAll("{{topic}}", input.topic)
    .replaceAll("{{targetRole}}", input.targetRole)
    .replaceAll("{{difficulty}}", input.difficulty)
    .replaceAll("{{questionCount}}", String(input.questionCount))
    .replaceAll("{{language}}", input.language);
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

function extractGroundingSources(
  response: GenerateContentResponse,
): Array<{ title: string; url: string }> {
  const chunks =
    response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seenUrls = new Set<string>();
  const sources: Array<{ title: string; url: string }> = [];

  for (const chunk of chunks) {
    const uri = chunk.web?.uri?.trim();
    if (!uri || seenUrls.has(uri)) {
      continue;
    }
    if (!z.url().safeParse(uri).success) {
      continue;
    }
    seenUrls.add(uri);
    sources.push({
      title: chunk.web?.title?.trim() || uri,
      url: uri,
    });
  }

  return sources;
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

function attachGroundingFallback(
  quiz: QuizResponse,
  groundingSources: Array<{ title: string; url: string }>,
): QuizResponse {
  if (
    quiz.status === "success" &&
    quiz.sources.length === 0 &&
    groundingSources.length > 0
  ) {
    return {
      ...quiz,
      sources: groundingSources,
    };
  }
  return quiz;
}

function isQuotaError(err: unknown): boolean {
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

export async function generateQuiz(rawInput: QuizInput): Promise<QuizResponse> {
  const input = QuizInputSchema.parse(rawInput);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY environment variable. Please set GEMINI_API_KEY in .env or .env.local.",
    );
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const enableGrounding = process.env.ENABLE_GROUNDING === "true";
  const ai = new GoogleGenAI({ apiKey });
  const prompt = renderPrompt(input);

  const callStandardGeneration = () =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

  let firstResponse: GenerateContentResponse;
  if (enableGrounding) {
    try {
      firstResponse = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });
    } catch (err) {
      if (isQuotaError(err)) {
        console.warn(
          "Search grounding quota unavailable, falling back to standard generation...",
        );
        firstResponse = await callStandardGeneration();
      } else {
        throw err;
      }
    }
  } else {
    firstResponse = await callStandardGeneration();
  }

  const groundingSources = extractGroundingSources(firstResponse);
  const firstText = firstResponse.text ?? "";
  const firstAttempt = parseAndValidate(firstText);

  if (firstAttempt.success) {
    return attachGroundingFallback(firstAttempt.data, groundingSources);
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
    return attachGroundingFallback(retryAttempt.data, groundingSources);
  }

  throw new Error(
    `Quiz generation failed after self-repair retry.\nInitial error: ${firstAttempt.errorDetails}\nRetry error: ${retryAttempt.errorDetails}`,
  );
}
