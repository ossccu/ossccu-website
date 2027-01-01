import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/dashboard", "/onboarding", "/api/"],
      },
    ],
    sitemap: "https://ossccu.pro.bd/sitemap.xml",
  };
}
