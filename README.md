# 99 Group Employee Quiz Builder (Option C)

**Live Demo:** [https://99group-quiz-builder.vercel.app/](https://99group-quiz-builder.vercel.app/)

An internal learning tool for **99 Group** (Rumah123, 99.co, SRX) that turns real estate, PropTech, mortgage (KPR), and agent-skills topics into role-tailored multiple-choice quizzes in English or Bahasa Indonesia, grounded in live web sources.

See [docs/architecture.md](docs/architecture.md) for the pipeline diagram and module breakdown.

## Key Features

- **Live Web Grounding (Tavily + Health Checks):** Pulls live context from the Tavily Search API, checks URL reachability in parallel (`HEAD` with `GET` fallback), and only cites sources that pass a deterministic whitelist.
- **Domain Guardrail:** Rejects out-of-domain topics (cooking recipes, unrelated trivia, etc.) with a structured `rejected` payload and points to relevant 99 Group / real estate topics instead.
- **Quick Preset Topics:** A set of property topic presets in the generator form, so L&D reviewers can try the workflow without typing a prompt from scratch.
- **Builder View vs. Employee View:**
  - **Builder View (Default):** Lets L&D / team leads check every question, answer key, explanation, and source citation before sharing. They don't have to take the quiz first to see what's in it.
  - **Employee View:** An interactive quiz runner with progress tracking, instant feedback, and a scored results dashboard.
- **Toast Notifications (`goey-toast`):** Non-blocking status feedback for generation, guardrail rejections, copy actions, and exports.
- **JSON & Markdown Export:** Download or copy any generated quiz as structured JSON or clean Markdown from Builder View.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, shadcn/ui, Lucide / Hugeicons, Motion, `goey-toast`
- **AI & Grounding:** Google Gemini API (`@google/genai`, default `gemini-3.1-flash-lite`), Tavily Search API
- **Validation:** Zod v4 (`QuizInputSchema` & `QuizResponseSchema`) with 1x automatic self-repair retry
- **Testing:** `tsx` headless engine test runner (`scripts/test-engine.ts`), Playwright

## Folder Structure

```text
.
├── docs/
│   └── architecture.md        # Pipeline flowchart and separation of concerns
├── examples/                  # Saved JSON outputs from real engine runs
├── prompts/
│   └── quiz-generator.md      # Version-controlled prompt template
├── scripts/
│   ├── test-cases.ts          # Test scenarios (in-domain, bilingual, guardrail)
│   └── test-engine.ts         # Headless CLI runner for generateQuiz()
└── src/
    ├── app/
    │   ├── api/generate-quiz/ # POST /api/generate-quiz route handler
    │   └── page.tsx           # Main application entry
    ├── components/            # Generator form, Builder View, Employee View, Results, Toasts
    └── lib/
        ├── export-quiz.ts     # JSON & Markdown export helpers
        ├── quiz-engine.ts     # Gemini orchestration, self-repair, URL whitelist sanitizer
        ├── schema.ts          # Zod input/output contracts
        └── tavily.ts          # Tavily search client + parallel HTTP reachability checks
```

## Local Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env.local` (or `.env`) and fill in your keys:

   ```bash
   cp .env.example .env.local
   ```

   | Variable         | Required | Description                                                                                                                         |
   | ---------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
   | `GEMINI_API_KEY` | Yes      | Google Gemini API key used by `src/lib/quiz-engine.ts`.                                                                             |
   | `GEMINI_MODEL`   | Optional | Override the default Gemini model (`gemini-3.1-flash-lite`).                                                                        |
   | `TAVILY_API_KEY` | Optional | Tavily Search API key for live web grounding. If omitted, the engine gracefully falls back to empty search context without failing. |

3. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. **Run the headless engine test suite:**

   ```bash
   npx tsx scripts/test-engine.ts
   ```

   This executes the 4 scenarios in `scripts/test-cases.ts` and saves the real JSON outputs to `examples/`:

   | Test Case                 | Role / Lang           | Expected Status | Result                    | Saved Output                                                          |
   | ------------------------- | --------------------- | --------------- | ------------------------- | --------------------------------------------------------------------- |
   | `jakarta-market-updates`  | General Employee / EN | `success`       | Passed (5 Qs, grounded)   | [jakarta-market-updates.json](examples/jakarta-market-updates.json)   |
   | `agent-top-skills`        | Sales Agent / EN      | `success`       | Passed (5 Qs, grounded)   | [agent-top-skills.json](examples/agent-top-skills.json)               |
   | `kpr-takeover-id`         | Sales Agent / ID      | `success`       | Passed (5 Qs, grounded)   | [kpr-takeover-id.json](examples/kpr-takeover-id.json)                 |
   | `out-of-domain-guardrail` | General Employee / ID | `rejected`      | Passed (blocked politely) | [out-of-domain-guardrail.json](examples/out-of-domain-guardrail.json) |

## What Went Wrong & What I'd Change

1. **Gemini's Google Search grounding hit `429 RESOURCE_EXHAUSTED` on the free tier.**
   Turning on Gemini's built-in Google Search grounding tool ran straight into free-tier rate limits. I switched to the Tavily Search API for retrieval instead, with a fallback to empty context if `TAVILY_API_KEY` is missing or the search call fails.
2. **Hallucinated URLs when there was no grounding.**
   Without live search results, the model still made up plausible-looking source URLs. I added a URL whitelist (`sanitizeSources` in `src/lib/quiz-engine.ts`) that strips any source or `question.sourceUrl` not present in the verified Tavily results.
3. **Dead links from stale search index entries (HTTP 404s).**
   Even with Tavily grounding, some older indexed pages pointed to dead links — one example was a 2019 HSBC KPR article returning a 404. I added a parallel reachability check (`isUrlReachable` in `src/lib/tavily.ts`, `HEAD` with `GET` fallback on 405, 3-second timeout) to drop broken URLs before they reach the prompt.
4. **What I'd add next:**
   - A lightweight pre-classifier before the Tavily call, so out-of-domain topics get rejected without burning search quota or adding latency.
   - Inline question editing in Builder View, so reviewers can fix small phrasing issues (I saw one Bahasa Indonesia typo, "Mastereri" instead of "Menguasai," during testing) before exporting or launching Employee View.
