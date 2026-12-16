import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function readPdf(bytes: Uint8Array) {
  const loading = getDocument({ data: new Uint8Array(bytes) });
  try {
    const pdf = await loading.promise;
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const { items } = await page.getTextContent();
      const text = items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      const { width, height } = page.getViewport({ scale: 1 });
      const annotations = await page.getAnnotations();
      const links: string[] = annotations.flatMap(
        ({ url, unsafeUrl }) => url || unsafeUrl || [],
      );
      pages.push({ text, width, height, links });
    }
    return pages;
  } finally {
    await loading.destroy();
  }
}
