import { NextResponse } from "next/server";

import { removeStoryConfigItem, updateStoryConfigItem } from "@/lib/admin/services/event-service";
import type { StoryItemInput } from "@/lib/admin/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ storyItemId: string }> },
) {
  const { storyItemId } = await context.params;

  let body: StoryItemInput;

  try {
    body = (await req.json()) as StoryItemInput;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const result = await updateStoryConfigItem(storyItemId, body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}

export async function DELETE(
  _: Request,
  context: { params: Promise<{ storyItemId: string }> },
) {
  const { storyItemId } = await context.params;
  const deleted = await removeStoryConfigItem(storyItemId);
  return NextResponse.json({ ok: true, data: deleted });
}
