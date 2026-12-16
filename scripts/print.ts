import { mkdir, writeFile } from "node:fs/promises";
import { renderPdf } from "./render-pdf.ts";

await writeFile("build/resume.pdf", await renderPdf("public-pdf"));
console.log("Wrote public PDF to build/resume.pdf");

if (!process.argv.includes("--public-only")) {
  await mkdir("artifacts", { recursive: true });
  await writeFile("artifacts/resume.pdf", await renderPdf("application"));
  console.log("Wrote application PDF to artifacts/resume.pdf");
}
