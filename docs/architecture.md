# Architecture Overview

The **99 Group Employee Quiz Builder** separates user interface, API transport, prompt engineering, web grounding, and deterministic output validation into isolated layers so each stage can be tested, audited, and evolved independently.

## End-to-End Generation Pipeline

```mermaid
flowchart TD
    UI["User Input (Next.js UI)"] --> API["POST /api/generate-quiz"]
    API --> InputVal["Zod Input Validation (QuizInputSchema)"]
    InputVal -- "Invalid (HTTP 400)" --> Err400["Return Validation Error"]
    InputVal -- "Valid" --> Search["Tavily Search API + Parallel HTTP URL Health Check"]
    Search --> Prompt["Prompt Template (prompts/quiz-generator.md)"]
    Prompt --> Gemini["Gemini API (responseMimeType: application/json)"]
    Gemini --> Validate["JSON Extractor + Zod Validation (QuizResponseSchema)"]
    Validate -- "Parse / Schema Failure (1st Attempt)" --> Repair["1x Self-Repair Retry Prompt"]
    Repair --> GeminiRepair["Gemini API (Repair Call)"]
    GeminiRepair --> ValidateRetry["JSON Extractor + Zod Validation"]
    ValidateRetry -- "Still Invalid (HTTP 500)" --> Err500["Return Error"]
    Validate -- "Valid" --> Sanitize["Deterministic URL Whitelist Sanitizer"]
    ValidateRetry -- "Valid" --> Sanitize
    Sanitize --> Status{"Response Status"}
    Status -- "rejected" --> Rejected["Warning Toast + Rejection Banner & Suggested Topics"]
    Status -- "success" --> Mode{"UI View Mode"}
    Mode --> Builder["Builder View (Review & Export JSON / MD)"]
    Mode --> Employee["Employee View (Interactive Quiz & Score Dashboard)"]
```

### Key Pipeline Guarantees

- **Live Web Grounding with Reachability Filtering (`src/lib/tavily.ts`):** Fetches up to 6 results from Tavily, checks each URL in parallel (`HEAD` with `GET` fallback on HTTP `405`, 3-second timeout), drops dead links (`404`, `410`, `5xx`, or network failures), and passes up to 4 verified sources into the prompt context. If `TAVILY_API_KEY` is missing or Tavily fails, the pipeline degrades gracefully with empty search context.
- **Structured Output & Self-Repair (`src/lib/quiz-engine.ts`):** Calls Gemini (`gemini-3.1-flash-lite` by default, configurable via `GEMINI_MODEL`) with `responseMimeType: "application/json"`, extracts raw JSON even if wrapped in markdown fences or prose, and validates against `QuizResponseSchema`. On failure, the engine runs one automatic self-repair call with the exact validation error details.
- **Deterministic URL Whitelist (`sanitizeSources`):** Strips any citation URL from `sources` and nulls any `question.sourceUrl` that is not an exact match in the verified Tavily result set, preventing hallucinated links from ever reaching the UI.
- **Domain Guardrail:** Enforced at the prompt and schema levels (`status: "rejected"` with a clear `reason` and suggested in-domain topics) so off-topic requests return a structured rejection rather than a quiz.

## Separation of Concerns

| Directory                      | Responsibility                                                                                                                                                                                                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/`                     | Core domain logic decoupled from Next.js UI and HTTP routes: Zod schemas (`schema.ts`), Tavily search + HTTP health checks (`tavily.ts`), Gemini orchestration + self-repair + URL sanitizer (`quiz-engine.ts`), and JSON/Markdown exporters (`export-quiz.ts`). |
| `src/app/` & `src/components/` | Thin Next.js App Router transport (`src/app/api/generate-quiz/route.ts`) and client UI components for generation, Builder View review/export, Employee View interactive quiz runner, and results dashboard.                                                      |
| `prompts/`                     | Version-controlled prompt templates (`prompts/quiz-generator.md`) kept outside TypeScript source code for transparent prompt review and iteration.                                                                                                               |
| `scripts/`                     | Headless CLI test harness (`scripts/test-engine.ts`, `scripts/test-cases.ts`) that runs `generateQuiz()` directly against real test scenarios (including in-domain, bilingual, and out-of-domain guardrail cases) and writes reproducible outputs.               |
| `examples/`                    | Saved JSON outputs from real engine runs (`agent-top-skills.json`, `jakarta-market-updates.json`, `kpr-takeover-id.json`, `out-of-domain-guardrail.json`) providing verifiable evidence of schema compliance, citations, and guardrail behavior.                 |
