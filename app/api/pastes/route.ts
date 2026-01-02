import { redis } from "@/lib/redis";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { content, ttl_seconds, max_views } = body;

    // Validation
    if (!content || typeof content !== "string") {
      return NextResponse.json({ error: "Invalid content" }, { status: 400 });
    }

    if (ttl_seconds && ttl_seconds < 1) {
      return NextResponse.json({ error: "Invalid ttl_seconds" }, { status: 400 });
    }

    if (max_views && max_views < 1) {
      return NextResponse.json({ error: "Invalid max_views" }, { status: 400 });
    }

    const id = nanoid();
    const expiresAt = ttl_seconds ? Date.now() + ttl_seconds * 1000 : null;

    // Save to Redis
    await redis.hset(`paste:${id}`, {
      content,
      maxViews: max_views ?? null,
      views: 0,
      expiresAt,
    });

    // Set TTL in Redis if ttl_seconds is provided
    if (ttl_seconds) {
      await redis.expire(`paste:${id}`, ttl_seconds); // seconds
    }

    // Return paste URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    return NextResponse.json({
      id,
      url: `${baseUrl}/p/${id}`,
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
