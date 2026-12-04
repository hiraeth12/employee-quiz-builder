export interface SearchResult {
  title: string;
  url: string;
  content: string;
}

interface TavilyApiResult {
  title?: unknown;
  url?: unknown;
  content?: unknown;
}

interface TavilyApiResponse {
  results?: unknown;
}

const TAVILY_SEARCH_ENDPOINT = "https://api.tavily.com/search";
const REQUEST_TIMEOUT_MS = 10_000;
const URL_CHECK_TIMEOUT_MS = 3_000;
const URL_CHECK_USER_AGENT = "Mozilla/5.0 (compatible; QuizBuilderBot/1.0)";
const TAVILY_FETCH_LIMIT = 6;
const MAX_RETURNED_RESULTS = 4;
const MAX_CONTENT_LENGTH = 500;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function isUrlReachable(url: string): Promise<boolean> {
  const buildInit = (method: "HEAD" | "GET"): RequestInit => ({
    method,
    redirect: "follow",
    headers: {
      "User-Agent": URL_CHECK_USER_AGENT,
    },
    signal: AbortSignal.timeout(URL_CHECK_TIMEOUT_MS),
  });

  try {
    let response = await fetch(url, buildInit("HEAD"));
    if (response.status === 405) {
      response = await fetch(url, buildInit("GET"));
      void response.body?.cancel().catch(() => {});
    }

    const { status } = response;
    if (status === 404 || status === 410 || status >= 500) {
      return false;
    }

    return (status >= 200 && status < 400) || status === 403;
  } catch {
    return false;
  }
}

export async function searchTopicContext(
  topic: string,
  language: "id" | "en",
): Promise<SearchResult[]> {
  void language;

  const apiKey = process.env.TAVILY_API_KEY?.trim();
  if (!apiKey) {
    console.warn(
      "[tavily] TAVILY_API_KEY is not set; skipping live web search.",
    );
    return [];
  }

  try {
    const response = await fetch(TAVILY_SEARCH_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: apiKey,
        query: topic,
        search_depth: "basic",
        max_results: TAVILY_FETCH_LIMIT,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.warn(
        `[tavily] Search request failed with HTTP ${response.status}; falling back to empty context.`,
      );
      return [];
    }

    const data = (await response.json()) as TavilyApiResponse;
    if (!Array.isArray(data.results)) {
      return [];
    }

    const results: SearchResult[] = [];
    for (const item of data.results as TavilyApiResult[]) {
      const url = typeof item.url === "string" ? item.url.trim() : "";
      if (!url || !isValidHttpUrl(url)) {
        continue;
      }

      const title =
        typeof item.title === "string" && item.title.trim().length > 0
          ? item.title.trim()
          : url;

      const rawContent =
        typeof item.content === "string" ? item.content.trim() : "";
      const content =
        rawContent.length > MAX_CONTENT_LENGTH
          ? `${rawContent.slice(0, MAX_CONTENT_LENGTH)}...`
          : rawContent;

      results.push({ title, url, content });
    }

    const reachability = await Promise.all(
      results.map((item) => isUrlReachable(item.url)),
    );
    const reachableResults = results.filter((_, index) => reachability[index]);
    const droppedCount = results.length - reachableResults.length;
    if (droppedCount > 0) {
      console.warn(
        `[tavily] Dropped ${droppedCount} unreachable URL${droppedCount === 1 ? "" : "s"} from search results.`,
      );
    }

    return reachableResults.slice(0, MAX_RETURNED_RESULTS);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(
      `[tavily] Search request failed (${message}); falling back to empty context.`,
    );
    return [];
  }
}
