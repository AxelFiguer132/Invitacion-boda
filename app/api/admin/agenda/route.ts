import { NextResponse } from "next/server";

import { createScheduleConfigItem, getScheduleConfig } from "@/lib/admin/services/event-service";
import type { ScheduleItemInput } from "@/lib/admin/types";

export async function GET() {
  const schedule = await getScheduleConfig();
  return NextResponse.json({ data: schedule });
}

export async function POST(req: Request) {
  let body: ScheduleItemInput;

  try {
    body = (await req.json()) as ScheduleItemInput;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const result = await createScheduleConfigItem(body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}
