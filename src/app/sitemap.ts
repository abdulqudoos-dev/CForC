import type { MetadataRoute } from "next";
import { SITE } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "", priority: 1 },
    { path: "/templates", priority: 0.9 },
    { path: "/cover-letter-generator", priority: 0.9 },
    { path: "/ats-resume-checker", priority: 0.9 },
    { path: "/pricing", priority: 0.7 },
    { path: "/app/new", priority: 0.6 },
  ];
  return routes.map((r) => ({
    url: `${SITE.url}${r.path}`,
    changeFrequency: "weekly",
    priority: r.priority,
  }));
}
