import { InvitationStatusEnum } from "@prisma/client";
import { NextResponse } from "next/server";

import {
  createInvitationEntry,
  getInvitationList,
} from "@/lib/admin/services/invitation-service";
import type { InvitationInput } from "@/lib/admin/types";

function parseStatus(status: string): InvitationStatusEnum | null {
  if (!(status in InvitationStatusEnum)) {
    return null;
  }

  return status as InvitationStatusEnum;
}

export async function GET() {
  const invitations = await getInvitationList();
  return NextResponse.json({ data: invitations });
}

export async function POST(req: Request) {
  let body: Omit<InvitationInput, "status"> & { status: string };

  try {
    body = (await req.json()) as Omit<InvitationInput, "status"> & { status: string };
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const status = parseStatus(body.status);

  if (!status) {
    return NextResponse.json({ error: "INVALID_STATUS" }, { status: 400 });
  }

  const result = await createInvitationEntry({
    visibleName: body.visibleName,
    maxGuests: Number(body.maxGuests),
    status,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}
