import { NextResponse } from "next/server";

import { createStoryConfigItem, getStoryConfig } from "@/lib/admin/services/event-service";
import type { StoryItemInput } from "@/lib/admin/types";

export async function GET() {
  const story = await getStoryConfig();
  return NextResponse.json({ data: story });
}

export async function POST(req: Request) {
  let body: StoryItemInput;

  try {
    body = (await req.json()) as StoryItemInput;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const result = await createStoryConfigItem(body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}
