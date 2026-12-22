import type { Product } from "@/data/catalog";

export function normalizeProductSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .trim()
    .replace(/\s+/g, " ");
}

export function matchesProductSearch(product: Product, query: string): boolean {
  if (!query) return true;
  const fields = [
    product.name,
    product.code,
    product.shortDescription,
    ...product.variants.map((variant) => variant.name),
  ];
  return fields.some((field) => normalizeProductSearch(field).includes(query));
}
