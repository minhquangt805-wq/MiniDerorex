import type { MetadataRoute } from "next";
import { BLOG_POSTS, VISIBLE_PRODUCTS } from "@/data/catalog";
import { SITE_URL } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/san-pham", "/tu-mix-hoa", "/dat-theo-yeu-cau",
    "/cau-chuyen", "/lien-he", "/goc-dan-moc",
    ...VISIBLE_PRODUCTS.map((product) => `/san-pham/${product.slug}`),
    ...BLOG_POSTS.map((post) => `/goc-dan-moc/${post.slug}`),
  ];
  return paths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
