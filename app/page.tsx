import { redirect } from "next/navigation";
import { GuestInvitationView } from "@/components/public/guest-invitation-view";

type PageProps = {
  searchParams?: Promise<{
    code?: string;
    preview?: string;
  }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = searchParams ? await searchParams : undefined;
  const inviteCode = params?.code?.trim() ?? "";
  const preview = params?.preview === "1" || params?.preview === "true";

  if (!inviteCode) {
    redirect("/admin");
  }

  return <GuestInvitationView inviteCode={inviteCode} preview={preview} />;
}
