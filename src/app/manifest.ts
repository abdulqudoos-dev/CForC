import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CForC — AI CV & Cover Letter Builder",
    short_name: "CForC",
    description: "Build, tailor and export truthful, ATS-ready CVs and cover letters with AI.",
    start_url: "/app",
    display: "standalone",
    background_color: "#fbfaf7",
    theme_color: "#0f0e17",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
