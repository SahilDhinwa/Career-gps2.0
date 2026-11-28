import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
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
    sitemap: "https://atreya-med.vercel.app/sitemap.xml",
  };
}
