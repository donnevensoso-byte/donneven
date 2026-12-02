import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProviderProfileForm } from "@/components/forms/ProviderProfileForm";

export const metadata: Metadata = { title: "Mes services" };

export default async function ProviderSettingsPage({ searchParams }: { searchParams: Promise<{ bienvenue?: string }> }) {
  const { bienvenue } = await searchParams;
  const user = await requireUser("/compte/prestataire");
  const skills = await prisma.skill.findMany({ where: { userId: user.id } });
  return (
    <div className="container-app max-w-3xl py-8">
      <h1 className="heading text-3xl">{user.isProvider ? "Mes services et tarifs" : "Proposer mes services"}</h1>
      <p className="mt-1 text-slate-600">
        {bienvenue ? "Byenvini ! " : ""}Ce profil est visible par les clients. Plus il est complet, plus vous recevez de missions.
      </p>
      <div className="mt-6">
        <ProviderProfileForm p={{ ...user, skills }} />
      </div>
    </div>
  );
}
