import { ImageResponse } from "next/og";

export const alt = "CForC — the AI CV & cover letter studio that never makes things up";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0f0e17",
          color: "white",
          padding: 72,
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", right: -120, top: -120, width: 520, height: 520, borderRadius: 520, background: "rgba(79,70,229,0.55)", filter: "blur(80px)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700 }}>
          <div style={{ fontSize: 34, fontFamily: "sans-serif", fontWeight: 700, display: "flex" }}>
            CFor<span style={{ color: "#818cf8" }}>C</span>
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.02, display: "flex", flexDirection: "column" }}>
            <span>The AI that writes your CV —</span>
            <span style={{ fontStyle: "italic", color: "#d9f99d" }}>and never makes things up.</span>
          </div>
          <div style={{ fontSize: 26, fontFamily: "sans-serif", opacity: 0.7, display: "flex" }}>CV builder · Cover letters · Job match · ATS check</div>
        </div>
        <div
          style={{
            marginLeft: "auto",
            width: 300,
            height: 400,
            background: "white",
            borderRadius: 12,
            transform: "rotate(4deg)",
            marginTop: 40,
            padding: 28,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ width: 170, height: 18, background: "#0f0e17", borderRadius: 4 }} />
          <div style={{ width: 110, height: 10, background: "#4f46e5", borderRadius: 4 }} />
          {[220, 240, 200, 230, 180, 236, 210, 190].map((w, i) => (
            <div key={i} style={{ width: w, height: 8, background: i % 3 === 0 ? "#c7d2fe" : "#e7e5e4", borderRadius: 4, marginTop: i % 3 === 0 ? 10 : 0 }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
