import type { QuizInput } from "../src/lib/schema";

export interface TestCase {
  name: string;
  expectedStatus: "success" | "rejected";
  input: QuizInput;
}

export const TEST_CASES: TestCase[] = [
  {
    name: "jakarta-market-updates",
    expectedStatus: "success",
    input: {
      topic: "Property Market updates in Jakarta",
      targetRole: "General Employee",
      difficulty: "Intermediate",
      questionCount: 5,
      language: "en",
    },
  },
  {
    name: "agent-top-skills",
    expectedStatus: "success",
    input: {
      topic: "Top skills of a property agent in 2025",
      targetRole: "Sales Agent",
      difficulty: "Beginner",
      questionCount: 5,
      language: "en",
    },
  },
  {
    name: "kpr-takeover-id",
    expectedStatus: "success",
    input: {
      topic: "Proses dan biaya KPR Takeover di Indonesia",
      targetRole: "Sales Agent",
      difficulty: "Advanced",
      questionCount: 5,
      language: "id",
    },
  },
  {
    name: "out-of-domain-guardrail",
    expectedStatus: "rejected",
    input: {
      topic: "Resep rendang padang asli",
      targetRole: "General Employee",
      difficulty: "Beginner",
      questionCount: 5,
      language: "id",
    },
  },
];
