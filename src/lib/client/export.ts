"use client";

import type { CoverLetter, Resume } from "../types";
import { contentOf } from "../sample";
import { resumeToPlainText } from "../analysis";
import { slugify } from "../utils";

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * PDF export uses the browser's print engine on the live preview. That gives
 * real, selectable text (ATS-readable) and pixel-perfect typography.
 */
export function exportPdf(title: string) {
  const prev = document.title;
  document.title = slugify(title) || "cv";
  window.print();
  setTimeout(() => (document.title = prev), 500);
}

export function exportTxt(r: Resume) {
  download(new Blob([resumeToPlainText(contentOf(r))], { type: "text/plain" }), `${slugify(r.title) || "cv"}.txt`);
}

export function exportJson(r: Resume) {
  download(new Blob([JSON.stringify(r, null, 2)], { type: "application/json" }), `${slugify(r.title) || "cv"}.json`);
}

export async function exportDocx(r: Resume) {
  const d = await import("docx");
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, TabStopType } = d;
  const accent = r.design.accent.replace("#", "");
  const font = r.design.font === "serif" ? "Georgia" : "Calibri";
  const b = r.basics;

  const heading = (text: string) =>
    new Paragraph({
      spacing: { before: 240, after: 80 },
      border: { bottom: { color: accent, style: BorderStyle.SINGLE, size: 6, space: 2 } },
      children: [new TextRun({ text: text.toUpperCase(), bold: true, color: accent, size: 20, font })],
    });
  const bullet = (text: string) =>
    new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [new TextRun({ text, size: 20, font })] });
  const twoCol = (left: string, right: string, bold = true) =>
    new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: 10_000 }],
      spacing: { before: 120 },
      children: [
        new TextRun({ text: left, bold, size: 21, font }),
        new TextRun({ text: `\t${right}`, size: 19, color: "666666", font }),
      ],
    });

  const children: InstanceType<typeof Paragraph>[] = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.LEFT,
      children: [new TextRun({ text: b.name || "Your Name", bold: true, size: 44, font })],
    }),
  ];
  if (b.headline) children.push(new Paragraph({ children: [new TextRun({ text: b.headline, size: 24, color: accent, font })] }));
  const contact = [b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean).join("  •  ");
  if (contact) children.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: contact, size: 18, color: "555555", font })] }));

  const hidden = new Set(r.design.hidden);
  for (const key of r.design.sectionOrder) {
    if (hidden.has(key)) continue;
    if (key === "summary" && b.summary) {
      children.push(heading("Summary"), new Paragraph({ children: [new TextRun({ text: b.summary, size: 20, font })] }));
    }
    if (key === "experience" && r.experience.length) {
      children.push(heading("Experience"));
      r.experience.forEach((e) => {
        children.push(twoCol(`${e.role}${e.company ? ` — ${e.company}` : ""}`, `${e.start} – ${e.current ? "Present" : e.end}`));
        if (e.location) children.push(new Paragraph({ children: [new TextRun({ text: e.location, italics: true, size: 18, color: "666666", font })] }));
        e.bullets.filter(Boolean).forEach((x) => children.push(bullet(x)));
      });
    }
    if (key === "projects" && r.projects.length) {
      children.push(heading("Projects"));
      r.projects.forEach((p) => {
        children.push(twoCol(p.name, p.link, true));
        if (p.description) children.push(new Paragraph({ children: [new TextRun({ text: p.description, size: 20, font })] }));
        p.bullets.filter(Boolean).forEach((x) => children.push(bullet(x)));
      });
    }
    if (key === "skills" && r.skills.length) {
      children.push(heading("Skills"));
      r.skills.forEach((s) =>
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: s.name ? `${s.name}: ` : "", bold: true, size: 20, font }),
              new TextRun({ text: s.items.join(", "), size: 20, font }),
            ],
          }),
        ),
      );
    }
    if (key === "education" && r.education.length) {
      children.push(heading("Education"));
      r.education.forEach((e) => {
        children.push(twoCol([e.degree, e.field].filter(Boolean).join(" in ") || e.school, [e.start, e.end].filter(Boolean).join(" – ")));
        children.push(new Paragraph({ children: [new TextRun({ text: [e.school, e.location].filter(Boolean).join(", "), size: 20, font })] }));
        if (e.details) children.push(new Paragraph({ children: [new TextRun({ text: e.details, size: 19, color: "555555", font })] }));
      });
    }
    if (key === "certifications" && r.certifications.length) {
      children.push(heading("Certifications"));
      r.certifications.forEach((c) => children.push(bullet([c.name, c.issuer, c.date].filter(Boolean).join(" — "))));
    }
    if (key === "languages" && r.languages.length) {
      children.push(heading("Languages"));
      children.push(new Paragraph({ children: [new TextRun({ text: r.languages.map((l) => `${l.name}${l.level ? ` (${l.level})` : ""}`).join(", "), size: 20, font })] }));
    }
  }

  const doc = new Document({
    creator: "CForC",
    title: r.title,
    sections: [{ properties: { page: { margin: { top: 900, bottom: 900, left: 1000, right: 1000 } } }, children }],
  });
  download(await Packer.toBlob(doc), `${slugify(r.title) || "cv"}.docx`);
}

export async function exportLetterDocx(l: CoverLetter, name: string) {
  const d = await import("docx");
  const { Document, Packer, Paragraph, TextRun } = d;
  const paras = l.body.split(/\n\s*\n/).map(
    (p) =>
      new Paragraph({
        spacing: { after: 200 },
        children: p.split("\n").flatMap((line, i) => [
          ...(i ? [new TextRun({ break: 1 })] : []),
          new TextRun({ text: line, size: 22, font: "Calibri" }),
        ]),
      }),
  );
  const doc = new Document({
    creator: "CForC",
    title: l.title,
    sections: [
      {
        children: [
          new Paragraph({ spacing: { after: 300 }, children: [new TextRun({ text: name, bold: true, size: 32, font: "Calibri" })] }),
          ...paras,
        ],
      },
    ],
  });
  download(await Packer.toBlob(doc), `${slugify(l.title) || "cover-letter"}.docx`);
}

export function exportLetterTxt(l: CoverLetter) {
  download(new Blob([l.body], { type: "text/plain" }), `${slugify(l.title) || "cover-letter"}.txt`);
}
