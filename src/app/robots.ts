import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/dang-nhap", "/gio-hang", "/nha-cung-cap", "/tai-khoan", "/thanh-toan"],
    },
    sitemap: new URL("/sitemap.xml", SITE_URL).href,
  };
}
