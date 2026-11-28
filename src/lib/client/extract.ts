"use client";

/** Extracts text from an uploaded CV in the browser (nothing leaves the device). */
export async function extractText(file: File): Promise<{ text: string; source: "pdf" | "docx" | "text"; pdfBase64?: string }> {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) {
    const buf = await file.arrayBuffer();
    const text = await pdfToText(buf.slice(0));
    const pdfBase64 = file.size < 8 * 1024 * 1024 ? toBase64(new Uint8Array(buf)) : undefined;
    return { text, source: "pdf", pdfBase64 };
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { text: value, source: "docx" };
  }
  if (name.endsWith(".txt") || name.endsWith(".md") || file.type.startsWith("text/")) {
    return { text: await file.text(), source: "text" };
  }
  throw new Error("Unsupported file. Upload a PDF, DOCX or TXT file.");
}

async function pdfToText(data: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    // Rebuild reading order from positions: group items into lines by y,
    // sort lines top-to-bottom and items left-to-right, and only insert a
    // space when there is a visible gap (handles letter-spaced headings).
    type Item = { x: number; y: number; w: number; h: number; s: string };
    const items: Item[] = [];
    for (const it of content.items) {
      if (!("str" in it) || !it.str) continue;
      items.push({ x: it.transform[4], y: it.transform[5], w: it.width, h: Math.abs(it.transform[3]) || 10, s: it.str });
    }
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    const rows: Item[][] = [];
    for (const it of items) {
      const row = rows.find((r) => Math.abs(r[0].y - it.y) < Math.max(2, it.h * 0.35));
      if (row) row.push(it);
      else rows.push([it]);
    }
    rows.sort((a, b) => b[0].y - a[0].y);
    const lines = rows.map((row) => {
      row.sort((a, b) => a.x - b.x);
      let line = "";
      let end = -Infinity;
      for (const it of row) {
        const gap = it.x - end;
        if (line && gap > it.h * 0.18 && !line.endsWith(" ") && !it.s.startsWith(" ")) line += gap > it.h * 2.5 ? "  " : " ";
        line += it.s;
        end = it.x + it.w;
      }
      return line.replace(/\s+$/, "");
    });
    pages.push(lines.join("\n"));
  }
  return pages.join("\n\n");
}

function toBase64(bytes: Uint8Array) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}
