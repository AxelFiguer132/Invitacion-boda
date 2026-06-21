import type { EventConfigInput } from "@/lib/admin/types";

function isValidDate(value: string) {
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}

function normalizeWhatsapp(input: string) {
  return input.replace(/\s+/g, "").replace(/[^+\d]/g, "");
}

export function validateEventConfigInput(input: EventConfigInput) {
  const coupleNames = input.coupleNames.trim();
  const phrase = input.phrase.trim();
  const welcomeMessage = input.welcomeMessage.trim();
  const contactWhatsapp = normalizeWhatsapp(input.contactWhatsapp);
  const mainVideoUrl = (input.mainVideoUrl ?? "").trim();
  const showMusic = !!input.showMusic;
  const musicUrl = input.musicUrl ? input.musicUrl.trim() : null;
  const theme = input.theme ? input.theme.trim().toLowerCase() : "default";
  const heroImagePath = input.heroImagePath ? input.heroImagePath.trim() : "/hero/default.jpg";

  if (coupleNames.length < 3) {
    return { ok: false as const, error: "COUPLE_NAMES_REQUIRED" };
  }

  if (!isValidDate(input.weddingDatetime)) {
    return { ok: false as const, error: "INVALID_WEDDING_DATE" };
  }

  if (!isValidDate(input.rsvpDeadline)) {
    return { ok: false as const, error: "INVALID_RSVP_DEADLINE" };
  }

  const weddingDate = new Date(input.weddingDatetime);
  const deadline = new Date(input.rsvpDeadline);

  if (deadline.getTime() >= weddingDate.getTime()) {
    return { ok: false as const, error: "RSVP_DEADLINE_MUST_BE_BEFORE_WEDDING" };
  }

  if (phrase.length < 3) {
    return { ok: false as const, error: "PHRASE_REQUIRED" };
  }

  if (welcomeMessage.length < 8) {
    return { ok: false as const, error: "WELCOME_MESSAGE_REQUIRED" };
  }

  if (!/^\+?\d{10,15}$/.test(contactWhatsapp)) {
    return { ok: false as const, error: "INVALID_WHATSAPP" };
  }

  return {
    ok: true as const,
    data: {
      coupleNames,
      phrase,
      welcomeMessage,
      contactWhatsapp,
      mainVideoUrl,
      showMusic,
      musicUrl,
      theme,
      heroImagePath,
      weddingDatetime: weddingDate,
      rsvpDeadline: deadline,
    },
  };
}
