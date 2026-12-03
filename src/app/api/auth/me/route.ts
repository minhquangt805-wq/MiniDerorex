import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/serverStore";

export async function GET() {
  const user = await getCurrentSessionUser();
  return NextResponse.json({ user }, { status: 200 });
}
