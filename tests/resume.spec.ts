import { readFile, readdir } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { loadEnv } from "vite";
import { readPdf } from "../scripts/pdf.ts";
import { resume } from "../src/data.ts";

const phone = loadEnv("application", process.cwd(), "RESUME_").RESUME_PHONE;
const repositoryUrl = "https://github.com/philippecarle/resume";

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
    expect(pages[0].text).toContain(resume.basics.label);
    expect(pages[0].text).toContain("Staff Engineer - Pixieset");
    expect(pages[0].text).toContain("Tech Lead - Pixieset");
    expect(pages[0].text).toContain("15 engineers");
    expect(pages[0].text).toContain("15 products");
    expect(pages[0].text).toContain("10 shared libraries");
    expect(pages[1].text).toContain("Lead Developer - Apodis Pharma");
    expect(text).toContain(resume.basics.email);
    expect(text).toContain("$10,000");
    expect(text).not.toMatch(/Education|DotGo|Go programming workshop/);
    expect(text).not.toContain("References");
    for (const { name } of resume.references) expect(text).not.toContain(name);
    if (resume.volunteer.every((role) => role.websiteOnly))
      expect(text).not.toContain("Volunteering");
    expect(text).not.toContain("GLAMF");
    expect(text).not.toContain("Volunteer Leadership");
    expect(text).not.toContain("Download PDF");
    const links = pages.flatMap((page) => page.links);
    expect(links).toContain(`mailto:${resume.basics.email}`);
    expect(links).not.toContain(repositoryUrl);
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
    "References",
  ]);
  await expect(page.locator("#experience article")).toHaveCount(
    resume.work.length,
  );
  await expect(page.locator("#skills dt")).toHaveText(
    resume.skills.map((s) => s.name),
  );
  await expect(page.locator("#theme")).toBeHidden();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.locator(".particles")).toBeHidden();
  await expect(page.locator(".art")).toHaveCSS("background-image", /url\(/);
  const ribbon = page.getByRole("link", { name: /See on GitHub/ });
  await expect(ribbon).toBeVisible();
  await expect(ribbon).toHaveAttribute("href", repositoryUrl);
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
  await expect(page.locator("#references figcaption")).toHaveText(
    resume.references.map(({ name }) => name),
  );
  await page.emulateMedia({ media: "print" });
  await expect(ribbon).toBeHidden();
  await expect(link).toBeHidden();
  await expect(portrait).toBeHidden();
  await expect(page.getByText("- GLAMF")).toBeHidden();
  if (resume.volunteer.every((role) => role.websiteOnly))
    await expect(page.locator("#volunteer")).toBeHidden();
  await expect(page.locator("#references")).toBeHidden();
  await page.close();
});

test("web links open in new tabs and leave the résumé open", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const resumeUrl = page.url();
  const links = page.locator('a[href^="http"]');
  await expect(links.first()).toBeVisible();
  // Intercept destination tabs so this check also runs offline.
  await context.route("**/*", (route) =>
    route.fulfill({ contentType: "text/html", body: "Destination" }),
  );
  for (const link of await links.all()) {
    const url = await link.evaluate((a: HTMLAnchorElement) => a.href);
    const [tab] = await Promise.all([
      page.waitForEvent("popup", { timeout: 5000 }),
      link.click(),
    ]);
    await expect(tab).toHaveURL(url);
    expect(await tab.evaluate(() => window.opener === null)).toBe(true);
    await tab.close();
  }
  await expect(page).toHaveURL(resumeUrl);
});

test("dark mode is the default and the visitor's choice persists", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle dark mode" });
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.press("Enter");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("the planet reveals initials and uses a still for reduced motion and print", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const reveal = page.getByRole("button", {
    name: "Reveal initials in the particles",
  });
  const art = page.locator(".art");
  await expect(
    page.getByRole("button", { name: /^(Pause|Play) animation$/ }),
  ).toHaveCount(0);
  if (
    await page.evaluate(
      () => !!document.createElement("canvas").getContext("webgl2"),
    )
  ) {
    await expect(reveal).toBeVisible();
    const canvas = art.locator("canvas");
    await expect(canvas).toHaveCSS("pointer-events", "none");
    for (const width of [390, 768, 1200, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await canvas.boundingBox()).toMatchObject({ x: 0, y: 0, width });
      const orbit = (await reveal.boundingBox())!;
      const header = (await page.locator(".masthead").boundingBox())!;
      expect(orbit).toEqual(await art.boundingBox());
      expect(orbit.x + orbit.width).toBeCloseTo(header.x + header.width, 1);
      await page.locator(".channels a").first().click({ trial: true });
    }
    // The planet spins continuously, so two screenshots always differ.
    const revealProgress = () =>
      canvas.evaluate((element: HTMLCanvasElement) => {
        const gl = element.getContext("webgl2")!;
        const program = gl.getParameter(gl.CURRENT_PROGRAM);
        return gl.getUniform(program, gl.getUniformLocation(program, "morph")!);
      });
    expect(await revealProgress()).toBe(0);
    await reveal.press("Enter");
    await expect.poll(revealProgress).toBe(1);
  }
  await page.emulateMedia({ media: "print" });
  await expect(reveal).toBeHidden();
  await expect(art).toHaveCSS("background-image", /url\(/);
  await page.emulateMedia({ media: "screen", reducedMotion: "reduce" });
  await expect(reveal).toBeHidden();
  await expect(art).toHaveCSS("background-image", /url\(/);
});

test("the layout fits desktop, tablet and phone screens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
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
