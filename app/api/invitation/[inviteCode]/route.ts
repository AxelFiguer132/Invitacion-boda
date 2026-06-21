import { NextResponse } from "next/server";

import {
  getPublicInvitationByCode,
  markInvitationOpened,
} from "@/lib/invitation/rpc";

function getRequestIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");

  if (!forwarded) {
    return null;
  }

  return forwarded.split(",")[0]?.trim() ?? null;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ inviteCode: string }> },
) {
  const { inviteCode } = await context.params;

  if (!inviteCode) {
    return NextResponse.json({ error: "INVITE_CODE_REQUIRED" }, { status: 400 });
  }

  const { data, error } = await getPublicInvitationByCode(inviteCode);

  if (error || !data) {
    return NextResponse.json(
      {
        error: error ?? "INVITATION_NOT_FOUND",
      },
      { status: 404 },
    );
  }

  await markInvitationOpened({
    inviteCode,
    ipAddress: getRequestIp(req),
    userAgent: req.headers.get("user-agent"),
  });

  return NextResponse.json({ data });
}
