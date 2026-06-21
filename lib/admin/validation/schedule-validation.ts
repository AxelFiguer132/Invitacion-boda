import type { ScheduleItemInput } from "@/lib/admin/types";

function isValidTime(value: string) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}

export function validateScheduleItemInput(input: ScheduleItemInput) {
  const title = input.title.trim();
  const description = input.description?.trim() || null;

  if (title.length < 3) {
    return { ok: false as const, error: "SCHEDULE_TITLE_REQUIRED" };
  }

  if (!isValidTime(input.eventTime)) {
    return { ok: false as const, error: "SCHEDULE_TIME_INVALID" };
  }

  if (typeof input.orderIndex === "number" && (!Number.isInteger(input.orderIndex) || input.orderIndex < 1)) {
    return { ok: false as const, error: "SCHEDULE_ORDER_INVALID" };
  }

  return {
    ok: true as const,
    data: {
      title,
      description,
      eventTime: `${input.eventTime}:00`,
      orderIndex: input.orderIndex,
    },
  };
}
