import type { DressCodeInput } from "@/lib/admin/types";

export function validateDressCodeInput(input: DressCodeInput) {
  const title = input.title.trim();
  const description = input.description.trim();
  const adultsOnlyMessage = input.adultsOnlyMessage.trim();

  if (title.length < 3) {
    return { ok: false as const, error: "DRESS_CODE_TITLE_REQUIRED" };
  }

  if (description.length < 8) {
    return { ok: false as const, error: "DRESS_CODE_DESCRIPTION_REQUIRED" };
  }

  if (adultsOnlyMessage.length < 8) {
    return { ok: false as const, error: "ADULTS_ONLY_MESSAGE_REQUIRED" };
  }

  return {
    ok: true as const,
    data: {
      title,
      description,
      adultsOnly: input.adultsOnly,
      adultsOnlyMessage,
      referenceImagePath: input.referenceImagePath?.trim() || null,
    },
  };
}
