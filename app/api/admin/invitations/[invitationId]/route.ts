import { InvitationStatusEnum } from "@prisma/client";
import { NextResponse } from "next/server";

import {
  setInvitationDeleted,
  updateInvitationEntry,
} from "@/lib/admin/services/invitation-service";
import type { InvitationInput } from "@/lib/admin/types";

function parseStatus(status: string): InvitationStatusEnum | null {
  if (!(status in InvitationStatusEnum)) {
    return null;
  }

  return status as InvitationStatusEnum;
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ invitationId: string }> },
) {
  const { invitationId } = await context.params;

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

  const result = await updateInvitationEntry(invitationId, {
    visibleName: body.visibleName,
    maxGuests: Number(body.maxGuests),
    status,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ invitationId: string }> },
) {
  const { invitationId } = await context.params;
  const updated = await setInvitationDeleted(invitationId);
  return NextResponse.json({ ok: true, data: updated });
}
