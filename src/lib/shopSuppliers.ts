export const SHOP_SUPPLIERS = [
  "Len Handmade ND",
  "Mây Flower & Gift",
  "Vườn Hoa Len",
] as const;

export type ShopSupplierId = (typeof SHOP_SUPPLIERS)[number];

export function isShopSupplierId(value: string): value is ShopSupplierId {
  return SHOP_SUPPLIERS.some((supplier) => supplier === value);
}
