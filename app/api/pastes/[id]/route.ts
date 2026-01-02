
import { redis } from "@/lib/redis";
import { nowMs } from "@/lib/time";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const key = `paste:${params.id}`;
  const paste = await redis.hgetall<any>(key);

  if (!paste || Object.keys(paste).length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const now = nowMs(req);

  // Parse numbers
  const views = Number(paste.views ?? 0);
  const maxViews = paste.maxViews !== null ? Number(paste.maxViews) : null;
  const expiresAt = paste.expiresAt ? Number(paste.expiresAt) : null;

  // Check expiration
  if (expiresAt && now > expiresAt) {
    await redis.del(key); // delete expired paste
    return NextResponse.json({ error: "Expired" }, { status: 404 });
  }

  // Check max views
  if (maxViews !== null && views >= maxViews) {
    return NextResponse.json({ error: "View limit exceeded" }, { status: 404 });
  }

  // Increment views
  const newViews = await redis.hincrby(key, "views", 1);

  return NextResponse.json({
    content: paste.content,
    remaining_views: maxViews !== null ? maxViews - newViews : null,
    expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
  });
}
