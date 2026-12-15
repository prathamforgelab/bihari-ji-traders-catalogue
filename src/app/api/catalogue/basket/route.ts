import { NextResponse } from "next/server";
import { isDatabaseNotReadyError } from "@/db";
import { getPublishedBasketItemsByIds } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawIds = searchParams.get("ids") ?? "";
  const ids = rawIds
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 100);

  if (ids.length === 0) {
    return NextResponse.json(
      { verified: true, items: [] },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const items = await getPublishedBasketItemsByIds(ids);
    return NextResponse.json(
      { verified: true, items },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (isDatabaseNotReadyError(error)) {
      return NextResponse.json(
        { verified: false, items: [] },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { verified: false, items: [] },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
