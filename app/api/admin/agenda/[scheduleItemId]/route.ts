import { NextResponse } from "next/server";

import { removeScheduleConfigItem, updateScheduleConfigItem } from "@/lib/admin/services/event-service";
import type { ScheduleItemInput } from "@/lib/admin/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ scheduleItemId: string }> },
) {
  const { scheduleItemId } = await context.params;

  let body: ScheduleItemInput;

  try {
    body = (await req.json()) as ScheduleItemInput;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const result = await updateScheduleConfigItem(scheduleItemId, body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}

export async function DELETE(
  _: Request,
  context: { params: Promise<{ scheduleItemId: string }> },
) {
  const { scheduleItemId } = await context.params;
  const deleted = await removeScheduleConfigItem(scheduleItemId);
  return NextResponse.json({ ok: true, data: deleted });
}
