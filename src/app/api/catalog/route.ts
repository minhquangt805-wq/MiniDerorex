import { NextResponse } from "next/server";
import { getPublicSupplierCatalog, getPublicSupplierStock } from "@/lib/serverStore";

export async function GET(request: Request) {
  try {
    const productId = new URL(request.url).searchParams.get("productId");
    if (productId) {
      const stock = await getPublicSupplierStock(productId);
      return NextResponse.json({ updates: stock ? [stock] : [] }, {
        headers: { "Cache-Control": "no-store" },
      });
    }
    const catalog = await getPublicSupplierCatalog();
    return NextResponse.json(catalog, {
      headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" },
    });
  } catch {
    return NextResponse.json({ error: "Chưa tải được danh mục mới nhất." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
