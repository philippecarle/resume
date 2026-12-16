import { readFile } from "node:fs/promises";

const html = await readFile("build/index.html", "utf8");
const urls = new Set(
  [...html.matchAll(/<a\b[^>]*\bhref="(https?:[^"]+)"/g)].map((match) =>
    match[1].replaceAll("&amp;", "&"),
  ),
);
if (!urls.size) throw new Error("No external links in the rendered résumé");
await Promise.all(
  [...urls].map(async (url) => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
      await response.body?.cancel();
      if (response.ok) console.log(response.status, url);
      else if (
        [401, 403, 429, 999].includes(response.status) ||
        response.status >= 500
      )
        console.warn(`Could not verify ${url} (HTTP ${response.status})`);
      else {
        console.error(`Broken link ${url} (HTTP ${response.status})`);
        process.exitCode = 1;
      }
    } catch (error) {
      console.warn(
        `Could not verify ${url}`,
        error instanceof Error ? error.message : error,
      );
    }
  }),
);
