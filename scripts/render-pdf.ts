import { chromium } from "@playwright/test";
import { build } from "vite";
import { readPdf } from "./pdf.ts";

import type { Profile } from "../src/data.ts";

// Render the selected print profile in memory, without serving private HTML.
export async function renderPdf(mode: Exclude<Profile, "website">) {
  const result = await build({
    mode,
    logLevel: "warn",
    build: { write: false, assetsInlineLimit: 100_000 },
  });
  if ("close" in result)
    throw new Error("PDF generation requires a single build.");
  const bundles = Array.isArray(result) ? result : [result];
  const files = new Map(
    bundles.flatMap((bundle) =>
      bundle.output.map((file) => ["/" + file.fileName, file] as const),
    ),
  );

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 1200, height: 1697 },
    });
    await page.route("**/*", async (route) => {
      const path = new URL(route.request().url()).pathname;
      const file = files.get(path);
      if (!file || file.type !== "asset") return route.abort();
      const body =
        typeof file.source === "string"
          ? file.source
          : Buffer.from(file.source);
      await route.fulfill({
        body,
        contentType: path.endsWith(".html") ? "text/html" : "text/css",
      });
    });
    await page.emulateMedia({ media: "print" });
    await page.goto("http://resume.test/index.html");
    const fontsReady = await page.evaluate(async () => {
      await document.fonts.ready;
      return [400, 600, 800].every((weight) =>
        document.fonts.check(`${weight} 16px Barlow`),
      );
    });
    if (!fontsReady) throw new Error("The résumé fonts failed to load.");
    const bytes = await page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
    });
    const pages = await readPdf(bytes);
    if (pages.length !== 2)
      throw new Error(
        `Expected two pages, received ${pages.length}. Review print layout.`,
      );
    if (
      mode === "public-pdf" &&
      pages.some((page) => page.links.some((url) => url.startsWith("tel:")))
    ) {
      throw new Error("A phone link was detected in the public PDF.");
    }
    return bytes;
  } finally {
    await browser.close();
  }
}
