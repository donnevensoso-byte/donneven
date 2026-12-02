import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { todayLocal } from "@/lib/dates";
import { hasSerenity } from "@/lib/bookings";
import { COMMUNE_NAMES } from "@/lib/guyane";
import { RequestWizard } from "@/components/forms/RequestWizard";

export const metadata: Metadata = { title: "Publier une demande" };

export default async function NewRequestPage({ searchParams }: { searchParams: Promise<{ categorie?: string; commune?: string; prestataire?: string }> }) {
  const sp = await searchParams;
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();
  const user = await requireUser(`/demande/nouvelle${qs ? `?${qs}` : ""}`);
  const invited = sp.prestataire ? await prisma.user.findFirst({ where: { id: sp.prestataire, isProvider: true } }) : null;
  return (
    <div className="container-app max-w-2xl py-8">
      <RequestWizard
        initialCategory={sp.categorie}
        initialCommune={sp.commune && COMMUNE_NAMES.includes(sp.commune) ? sp.commune : user.commune}
        address={user.address ?? ""}
        minDate={todayLocal()}
        serenity={hasSerenity(user)}
        invited={invited ? { id: invited.id, name: `${invited.firstName} ${invited.lastName[0]}.` } : undefined}
      />
    </div>
  );
}
