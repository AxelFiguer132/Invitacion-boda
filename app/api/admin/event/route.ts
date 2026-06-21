import { NextResponse } from "next/server";

import { getOrCreatePrimaryEvent, updateEventConfig } from "@/lib/admin/services/event-service";
import type { EventConfigInput } from "@/lib/admin/types";

export async function GET() {
  const event = await getOrCreatePrimaryEvent();

  return NextResponse.json({
    data: {
      id: event.id,
      coupleNames: event.coupleNames,
      weddingDatetime: event.weddingDatetime,
      rsvpDeadline: event.rsvpDeadline,
      phrase: event.settings?.shareTitle ?? "",
      welcomeMessage: event.heroContent?.welcomeMessage ?? "",
      contactWhatsapp: event.settings?.contactWhatsapp ?? "",
      mainVideoUrl: event.heroContent?.mainVideoUrl ?? "",
      showMusic: event.settings?.showMusic ?? false,
      musicUrl: event.settings?.musicUrl ?? "",
      theme: event.settings?.theme ?? "default",
      heroImagePath: event.heroContent?.heroImagePath ?? "",
    },
  });
}

export async function PATCH(req: Request) {
  let body: EventConfigInput;

  try {
    body = (await req.json()) as EventConfigInput;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const result = await updateEventConfig(body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}
