import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { defineConfig, loadEnv, type ViteDevServer } from "vite";
import { forProfile } from "./src/data.ts";
import { Resume } from "./src/Resume.tsx";

export default defineConfig(({ command, mode }) => {
  const profile =
    command === "build" && (mode === "application" || mode === "public-pdf")
      ? mode
      : "website";
  const phone =
    profile === "application"
      ? loadEnv(mode, process.cwd(), "RESUME_").RESUME_PHONE
      : undefined;
  const data = forProfile(profile, phone);
  return {
    base: "./",
    server: { fs: { allow: ["src", "node_modules", "index.html", "public"] } },
    build: {
      outDir: profile === "website" ? "build" : "artifacts/print",
      modulePreload: false,
    },
    plugins: [
      {
        name: "static-resume",
        configureServer(server: ViteDevServer) {
          server.middlewares.use("/resume.pdf", async (_req, res, next) => {
            try {
              const { renderPdf } = await import("./scripts/render-pdf.ts");
              const pdf = await renderPdf("public-pdf");
              res.setHeader("Content-Type", "application/pdf");
              res.end(pdf);
            } catch (error) {
              next(error);
            }
          });
        },
        transformIndexHtml(html) {
          const body = renderToStaticMarkup(createElement(Resume, { data }));
          return html.replace("<!--resume-->", () => body);
        },
      },
    ],
  };
});
