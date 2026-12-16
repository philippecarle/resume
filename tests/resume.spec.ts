import { readFile, readdir } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { loadEnv } from "vite";
import { readPdf } from "../scripts/pdf.ts";
import { resume } from "../src/data.ts";

const phone = loadEnv("application", process.cwd(), "RESUME_").RESUME_PHONE;
test("public build contains no private contact data or application documents", async () => {
  const files = await readdir("build", { recursive: true });
  expect(files.filter((path) => /\.(pdf|map)$/i.test(path))).toEqual([
    "resume.pdf",
  ]);
  for (const file of files.filter((name) =>
    /\.(html|css|js|json)$/.test(name),
  )) {
    const contents = await readFile("build/" + file, "utf8");
    expect(contents.includes("tel:")).toBe(false);
    if (phone) {
      expect(contents.includes(phone)).toBe(false);
      expect(contents.includes(phone.replace(/\D/g, ""))).toBe(false);
    }
  }
});

for (const [profile, path] of [
  ["public", "build/resume.pdf"],
  ["application", "artifacts/resume.pdf"],
] as const) {
  test(`the ${profile} PDF has two searchable A4 pages and the right contact details`, async () => {
    const pages = await readPdf(await readFile(path));
    expect(pages).toHaveLength(2);
    for (const page of pages) {
      expect(Math.abs(page.width - 595)).toBeLessThan(1);
      expect(Math.abs(page.height - 842)).toBeLessThan(1);
    }
    const text = pages.map((p) => p.text).join(" ");
    expect(pages[0].text).toContain("Staff Engineer - Pixieset");
    expect(pages[1].text).toContain("References");
    expect(text).toContain(resume.basics.email);
    expect(text).toContain("$10,000");
    expect(text).toContain("Christmas Eve Volunteer");
    expect(text).not.toContain("GLAMF");
    expect(text).not.toContain("Volunteer Leadership");
    expect(text).not.toContain("Download PDF");
    const links = pages.flatMap((page) => page.links);
    expect(links).toContain(`mailto:${resume.basics.email}`);
    const includePhone = profile === "application" && Boolean(phone);
    expect(links.some((url) => url.startsWith("tel:"))).toBe(includePhone);
    if (phone) {
      expect(text.includes(phone)).toBe(includePhone);
      if (!includePhone)
        expect(text.replace(/\D/g, "").includes(phone.replace(/\D/g, ""))).toBe(
          false,
        );
    }
    for (const { position, company } of resume.work)
      expect(text).toContain(position + " - " + company);
    for (const group of resume.skills) expect(text).toContain(group.name);
  });
}

test("content and links work with JavaScript disabled", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText(resume.basics.name);
  const portrait = page.getByRole("img", { name: /Philippe CARLE/ });
  await expect(portrait).toHaveAttribute("src", "./portrait.png");
  await expect(portrait).toHaveJSProperty("naturalWidth", 256);
  await expect(page.locator("h2")).toHaveText([
    "Experience",
    "Skills",
    "Certifications",
    "Speaking",
    "Volunteering",
    "Interests",
    "Education",
    "References",
  ]);
  await expect(page.locator("#experience article")).toHaveCount(
    resume.work.length,
  );
  await expect(page.locator("#skills dt")).toHaveText(
    resume.skills.map((s) => s.name),
  );
  await expect(page.locator("#theme")).toBeHidden();
  const link = page.getByRole("link", { name: "Download PDF" });
  await expect(link).toHaveAttribute("href", "./resume.pdf");
  const downloading = page.waitForEvent("download");
  await link.click();
  const file = await downloading;
  expect(file.suggestedFilename()).toBe("Philippe-Carle-Resume.pdf");
  expect(
    (await readFile(await file.path())).equals(
      await readFile("build/resume.pdf"),
    ),
  ).toBe(true);
  await expect(page.getByText("- GLAMF")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(link).toBeHidden();
  await expect(portrait).toBeHidden();
  await expect(page.getByText("- GLAMF")).toBeHidden();
  await expect(page.getByText(/Christmas Eve Volunteer/)).toBeVisible();
  await page.close();
});

test("theme follows the system and respects a saved override", async ({
  page,
}) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle dark mode" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("the layout fits desktop, tablet and phone screens", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 1200, 992, 820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      `${width}px viewport`,
    ).toBe(width);
    if (width === 1200 || width === 390) {
      await expect(page).toHaveScreenshot(`resume-${width}.png`, {
        maxDiffPixelRatio: 0.002,
      });
    }
  }
});
