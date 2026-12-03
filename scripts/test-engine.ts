import fs from "node:fs";
import path from "node:path";
import { config } from "dotenv";
import { TEST_CASES } from "./test-cases";
import { generateQuiz } from "../src/lib/quiz-engine";

// Load .env.local first (Next.js precedence) and .env as fallback
config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  const targetName = process.argv[2];

  const casesToRun = targetName
    ? TEST_CASES.filter((tc) => tc.name === targetName)
    : TEST_CASES;

  if (casesToRun.length === 0) {
    const available = TEST_CASES.map((tc) => tc.name).join(", ");
    console.error(
      `Unknown test case "${targetName}". Available test cases: ${available}`
    );
    process.exit(1);
  }

  const examplesDir = path.join(process.cwd(), "examples");
  fs.mkdirSync(examplesDir, { recursive: true });

  let failedCount = 0;

  for (const testCase of casesToRun) {
    console.log(`\nRunning [${testCase.name}]...`);
    const startMs = Date.now();

    try {
      const result = await generateQuiz(testCase.input);
      const durationMs = Date.now() - startMs;

      const outputPath = path.join(examplesDir, `${testCase.name}.json`);
      fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), "utf-8");

      const statusMatches = result.status === testCase.expectedStatus;
      const badge = statusMatches ? "PASS" : "FAIL";

      if (!statusMatches) {
        failedCount++;
      }

      if (result.status === "success") {
        console.log(
          `[${badge}] ${testCase.name} (${durationMs}ms) | status=${result.status} (expected=${testCase.expectedStatus}) | title="${result.quizTitle}" | questions=${result.questions.length} | sources=${result.sources.length}`
        );
      } else {
        console.log(
          `[${badge}] ${testCase.name} (${durationMs}ms) | status=${result.status} (expected=${testCase.expectedStatus}) | reason="${result.reason}"`
        );
      }
      console.log(`  Saved -> examples/${testCase.name}.json`);
    } catch (err) {
      const durationMs = Date.now() - startMs;
      failedCount++;
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[ERROR] ${testCase.name} (${durationMs}ms): ${message}`);
    }
  }

  console.log(
    `\nCompleted ${casesToRun.length} test case(s): ${casesToRun.length - failedCount} passed, ${failedCount} failed.`
  );

  if (failedCount > 0) {
    process.exit(1);
  }
}

main();
