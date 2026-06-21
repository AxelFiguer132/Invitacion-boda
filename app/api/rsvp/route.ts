import { NextResponse } from "next/server";

import { upsertInvitationRsvp } from "@/lib/invitation/rpc";

type RsvpRequestBody = {
  inviteCode?: string;
  guestNames?: string[];
  preview?: boolean;
};

function getRequestIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");

  if (!forwarded) {
    return null;
  }

  return forwarded.split(",")[0]?.trim() ?? null;
}

export async function POST(req: Request) {
  let body: RsvpRequestBody;

  try {
    body = (await req.json()) as RsvpRequestBody;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const inviteCode = body.inviteCode?.trim();

  if (!inviteCode) {
    return NextResponse.json({ error: "INVITE_CODE_REQUIRED" }, { status: 400 });
  }

  if (!Array.isArray(body.guestNames)) {
    return NextResponse.json({ error: "GUEST_NAMES_REQUIRED" }, { status: 400 });
  }

  const guestNames = body.guestNames
    .map((name) => name.trim())
    .filter((name) => name.length > 0);

  const result = await upsertInvitationRsvp({
    inviteCode,
    guestNames,
    ipAddress: getRequestIp(req),
    userAgent: req.headers.get("user-agent"),
    preview: body.preview ?? false,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error ?? "RSVP_FAILED",
      },
      { status: 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    status: result.status,
    guestCount: result.guestCount,
  });
}
