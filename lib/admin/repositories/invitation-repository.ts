import { InvitationStatusEnum } from "@prisma/client";

import { prisma } from "@/lib/prisma";

function randomCode(length = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";

  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }

  return out;
}

export async function generateUniqueInviteCode() {
  let attempts = 0;

  while (attempts < 10) {
    const code = randomCode(8);
    const exists = await prisma.invitation.findUnique({
      where: { inviteCode: code },
      select: { id: true },
    });

    if (!exists) {
      return code;
    }

    attempts += 1;
  }

  throw new Error("FAILED_TO_GENERATE_CODE");
}

export async function listInvitations(eventId: string) {
  return prisma.invitation.findMany({
    where: {
      eventId,
      deletedAt: null,
    },
    include: {
      rsvpGuests: {
        where: { isConfirmed: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createInvitation(data: {
  eventId: string;
  visibleName: string;
  maxGuests: number;
  status: InvitationStatusEnum;
}) {
  const inviteCode = await generateUniqueInviteCode();

  return prisma.invitation.create({
    data: {
      eventId: data.eventId,
      visibleName: data.visibleName,
      maxGuests: data.maxGuests,
      status: data.status,
      inviteCode,
    },
    include: {
      rsvpGuests: true,
    },
  });
}

export async function updateInvitation(
  invitationId: string,
  data: {
    visibleName?: string;
    maxGuests?: number;
    status?: InvitationStatusEnum;
  },
) {
  return prisma.invitation.update({
    where: { id: invitationId },
    data,
    include: {
      rsvpGuests: {
        where: { isConfirmed: true },
      },
    },
  });
}

export async function disableInvitation(invitationId: string) {
  return prisma.invitation.update({
    where: { id: invitationId },
    data: {
      status: InvitationStatusEnum.disabled,
    },
  });
}

export async function reactivateInvitation(invitationId: string) {
  return prisma.invitation.update({
    where: { id: invitationId },
    data: {
      status: InvitationStatusEnum.sent,
    },
  });
}

export async function deleteInvitation(invitationId: string) {
  return prisma.invitation.update({
    where: { id: invitationId },
    data: {
      deletedAt: new Date(),
    },
  });
}
