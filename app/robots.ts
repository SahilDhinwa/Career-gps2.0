import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://atreya-med.vercel.app").replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api/",
        "/account/",
        "/login",
        "/signup",
        "/profile",
        "/experimental/",
        "/about-later",
        "/diagnosis-hub-server",
        "/dincharya",
        "/study-abroad/",
        "/scholarships",
        "/pathways",
        "/roadmap/",
        "/dashboard/",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
