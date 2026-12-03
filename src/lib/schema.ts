import { z } from "zod";

export const TargetRoleSchema = z.enum([
  "Sales Agent",
  "Marketing",
  "Customer Service",
  "General Employee",
]);

export const DifficultySchema = z.enum([
  "Beginner",
  "Intermediate",
  "Advanced",
]);

export const LanguageSchema = z.enum(["id", "en"]);

export const QuizInputSchema = z.object({
  topic: z.string().trim().min(3).max(150),
  targetRole: TargetRoleSchema,
  difficulty: DifficultySchema,
  questionCount: z.number().int().min(3).max(10).default(5),
  language: LanguageSchema.default("en"),
});

export const QuizQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string(),
  category: z.string(),
  sourceUrl: z.url().nullable(),
});

export const QuizSourceSchema = z.object({
  title: z.string(),
  url: z.url(),
});

export const QuizSuccessResponseSchema = z.object({
  status: z.literal("success"),
  quizTitle: z.string(),
  summary: z.string(),
  targetRole: TargetRoleSchema,
  difficulty: DifficultySchema,
  language: LanguageSchema,
  sources: z.array(QuizSourceSchema),
  questions: z.array(QuizQuestionSchema).min(1),
});

export const QuizRejectedResponseSchema = z.object({
  status: z.literal("rejected"),
  reason: z.string(),
  suggestedTopics: z.array(z.string()).length(3),
});

export const QuizResponseSchema = z.discriminatedUnion("status", [
  QuizSuccessResponseSchema,
  QuizRejectedResponseSchema,
]);

export type QuizInput = z.infer<typeof QuizInputSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type QuizResponse = z.infer<typeof QuizResponseSchema>;
export type QuizSuccessResponse = z.infer<typeof QuizSuccessResponseSchema>;
export type QuizRejectedResponse = z.infer<typeof QuizRejectedResponseSchema>;
