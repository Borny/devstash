import type { NextRequest } from "next/server";

import { auth } from "@/auth";
import { getItemDetail } from "@/lib/db/items";
import { getDemoUserId } from "@/lib/db/users";

// Full item details for the item drawer. API routes aren't covered by the
// proxy matcher, so the session is checked here.
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/items/[id]">) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Item pages still show the demo user's data, so look items up for the same user.
  const userId = await getDemoUserId();
  const { id } = await ctx.params;
  const item = userId ? await getItemDetail(userId, id) : null;
  if (!item) {
    return Response.json({ error: "Item not found" }, { status: 404 });
  }

  return Response.json(item, { headers: { "Cache-Control": "private, no-store" } });
}
