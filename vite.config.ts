import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { defineConfig, loadEnv } from "vite";
import { forProfile } from "./src/data.ts";
import { Resume } from "./src/Resume.tsx";

export default defineConfig(({ command, mode }) => {
  const application = command === "build" && mode === "application";
  const phone = application
    ? loadEnv(mode, process.cwd(), "RESUME_").RESUME_PHONE
    : undefined;
  const data = forProfile(application ? "application" : "website", phone);
  return {
    base: "./",
    server: { fs: { allow: ["src", "node_modules", "index.html", "public"] } },
    build: {
      outDir: application ? "artifacts/print" : "build",
      modulePreload: false,
    },
    plugins: [
      {
        name: "static-resume",
        transformIndexHtml(html) {
          const body = renderToStaticMarkup(createElement(Resume, { data }));
          return html.replace("<!--resume-->", () => body);
        },
      },
    ],
  };
});
