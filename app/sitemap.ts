import type { MetadataRoute } from "next";
import { PUBLIC_ROUTES } from "../lib/content/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://atreya-med.vercel.app").replace(/\/$/, "");
  return PUBLIC_ROUTES.filter((route) => route.sitemap).map((route) => ({
    url: `${baseUrl}${route.path === "/" ? "" : route.path}`,
    changeFrequency: route.sitemap!.changeFrequency,
    priority: route.sitemap!.priority,
  }));
}
