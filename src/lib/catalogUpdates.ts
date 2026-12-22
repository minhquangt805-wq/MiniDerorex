import type { Product } from "@/data/catalog";

export interface CatalogUpdates {
  products?: Product[];
  updates?: Array<Pick<Product, "id" | "inStock" | "totalStock">>;
}

export function mergeCatalog(base: Product[], catalog: CatalogUpdates): Product[] {
  const products = new Map(base.map((product) => [product.id, product]));
  for (const update of catalog.updates ?? []) {
    const current = products.get(update.id);
    if (current) products.set(update.id, { ...current, ...update });
  }
  for (const product of catalog.products ?? []) products.set(product.id, product);
  return [...products.values()];
}
