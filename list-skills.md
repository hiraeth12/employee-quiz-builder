# Installed Skills

Summary of all installed skills across Project, Global, and Built-in locations.

- **Project skills** (`.agents/skills`): **16**
- **Global skills** (`~/.agents/skills`): **24**
- **Built-in skills** (`~/.gemini/antigravity-cli/builtin/skills`): **16**
- **Total entries**: **56** (**55** unique skills — `playwright-cli` is installed in both Project and Global; Project overrides Global)

---

## 1. Project Skills (`.agents/skills`)

Location: `D:\folder sahrul\quiz-builder\quiz-builder\.agents\skills`

| #   | Skill                   | Description                                                                                                                                                                           |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `animate-ui`            | Animate React and Vue components with Animate UI (Motion-based primitives for Radix UI, Base UI, React Aria, and reka-ui), codemods, motion rules/tokens, audits, and animated icons. |
| 2   | `antislop`              | Anti Slop: core filter rules for AI coding agents to prevent generic AI slop.                                                                                                         |
| 3   | `antislop-code`         | Code comment hygiene for AI coding agents: remove generic AI-slop comments while keeping valuable ones.                                                                               |
| 4   | `antislop-layoutmobile` | Mobile layout skill for antislop: responsive layouts across screen sizes (grids, overflow, tap targets).                                                                              |
| 5   | `antislop-ui`           | UI and visual skill for antislop: color, layout, components, motion, and page performance.                                                                                            |
| 6   | `banner-design`         | Design banners for social media, ads, website heroes, creative assets, and print across multiple styles and platforms.                                                                |
| 7   | `brand`                 | Brand voice, visual identity, messaging frameworks, asset management, and brand consistency.                                                                                          |
| 8   | `design`                | Comprehensive design skill: brand identity, design tokens, UI styling, logo generation, CIP mockups, HTML presentations, banner design, icon design, and social photos.               |
| 9   | `design-system`         | Token architecture (primitive → semantic → component), CSS variables, spacing/typography scales, component specs, and strategic slide creation.                                       |
| 10  | `impeccable`            | Design, redesign, critique, audit, polish, simplify, harden, animate, or improve frontend interfaces (web, dashboards, product UI, forms, native screens) and design systems.         |
| 11  | `playwright-cli`        | Automate browser interactions, test web pages, and work with Playwright tests. _(Also installed globally; project copy takes precedence.)_                                            |
| 12  | `slides`                | Create strategic HTML presentations with Chart.js, design tokens, responsive layouts, copywriting formulas, and contextual slide strategies.                                          |
| 13  | `ui-styling`            | Build accessible user interfaces with shadcn/ui (Radix UI + Tailwind), Tailwind CSS utility-first styling, dark mode, and canvas-based visual designs.                                |
| 14  | `ui-ux-pro-max`         | UI/UX design intelligence for web, mobile, and desktop with searchable styles, palettes, font pairings, UX guidelines, icons, GSAP presets, charts, and stack guides.                 |
| 15  | `web-design-guidelines` | Review UI code for Web Interface Guidelines compliance (accessibility, UX, design best practices).                                                                                    |
| 16  | `writing-guidelines`    | Review documentation and prose for Writing Guidelines compliance (style, voice, and tone).                                                                                            |

---

## 2. Global Skills (`~/.agents/skills`)

Location: `C:\Users\AS\.agents\skills`

| #   | Skill                     | Description                                                                                                                                                 |
| --- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `cavecrew`                | Delegate to `cavecrew-investigator`, `cavecrew-builder`, or `cavecrew-reviewer` for compressed output that keeps main context lean.                         |
| 2   | `caveman`                 | Terse caveman voice: answer first, fluff gone, every technical fact kept (`/caveman`).                                                                      |
| 3   | `caveman-commit`          | Write a Conventional Commits message compressed to intent only (`/commit`, `/caveman-commit`).                                                              |
| 4   | `caveman-compress`        | Compress a memory file (e.g., `CLAUDE.md` or todo list) into caveman format to save input tokens (`/caveman-compress`).                                     |
| 5   | `caveman-discover`        | Find and label every LLM workflow in a repository so Caveman Cloud groups spend by workflow.                                                                |
| 6   | `caveman-evidence-review` | Read-only review of Caveman Cloud evidence: cost, Cave Score, workflows, traces, latency, errors, routing, and savings.                                     |
| 7   | `caveman-explore`         | Read-only repository explorer for cold-start orientation or broad cross-file localization returning `path:line` citations.                                  |
| 8   | `caveman-help`            | Quick-reference card for the caveman skills and commands (`/caveman-help`).                                                                                 |
| 9   | `caveman-learn`           | Review Caveman learn reports of ranked token sinks, apply cost-lowering fixes with consent, and report savings.                                             |
| 10  | `caveman-manage`          | Inspect Caveman Cloud's experiment lifecycle and block unsafe execution (start, approve, cancel, promote, or roll back).                                    |
| 11  | `caveman-optimize`        | Turn a Caveman optimization observation into an operator-chosen candidate with a paired baseline evaluation.                                                |
| 12  | `caveman-review`          | Compressed code review — one line per finding with location, problem, and fix (`/caveman-review`).                                                          |
| 13  | `caveman-setup`           | Wire a repository through the Caveman Cloud gateway so every LLM request is measured with no behavior change.                                               |
| 14  | `caveman-stats`           | Show recorded output and cache-read token usage and mode attribution (`/caveman-stats`).                                                                    |
| 15  | `design-taste-frontend`   | Anti-slop frontend art direction skill (tasteskill v2) for landing pages, marketing sites, portfolios, and public-facing web pages with browser inspection. |
| 16  | `investigate-first`       | Diagnose ambiguous failures before editing using evidence-ranked hypotheses.                                                                                |
| 17  | `lean-build`              | Build feature work with high overbuilding risk while enforcing repository reuse, strict scope, and explicit stop conditions.                                |
| 18  | `megacave`                | Caveman in Classical Chinese (文言文 register): far fewer characters, technical terms verbatim (`/megacave` or `/caveman wenyan`, manual invocation only).  |
| 19  | `migration`               | Implement reversible, compatibility-safe transitions for schemas, data, APIs, protocols, configs, or dependencies.                                          |
| 20  | `playwright-cli`          | Automate browser interactions, test web pages, and work with Playwright tests. _(Overridden by project-level `playwright-cli`.)_                            |
