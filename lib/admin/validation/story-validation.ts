import type { StoryItemInput } from "@/lib/admin/types";

function parseDate(value?: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

export function validateStoryItemInput(input: StoryItemInput) {
  const title = input.title.trim();
  const description = input.description.trim();
  const eventDate = parseDate(input.eventDate);

  if (title.length < 3) {
    return { ok: false as const, error: "STORY_TITLE_REQUIRED" };
  }

  if (description.length < 8) {
    return { ok: false as const, error: "STORY_DESCRIPTION_REQUIRED" };
  }

  if (input.eventDate && !eventDate) {
    return { ok: false as const, error: "STORY_EVENT_DATE_INVALID" };
  }

  return {
    ok: true as const,
    data: {
      title,
      description,
      imagePath: input.imagePath?.trim() || null,
      eventDate,
    },
  };
}
