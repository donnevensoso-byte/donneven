import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RegisterForm } from "@/components/forms/RegisterForm";

export const metadata: Metadata = { title: "Inscription" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ suite?: string; role?: string }> }) {
  const { suite, role } = await searchParams;
  if (await getCurrentUser()) redirect("/compte");
  return (
    <div className="container-app max-w-md py-12">
      <h1 className="heading text-3xl">Créer un compte</h1>
      <p className="mt-1 text-slate-600">Créez votre compte gratuitement, en moins d&apos;une minute.</p>
      <div className="card mt-6 p-6">
        <RegisterForm suite={suite} role={role === "prestataire" ? "prestataire" : "client"} />
      </div>
      <p className="mt-4 text-center text-sm text-slate-600">
        Déjà inscrit ? <Link href={`/connexion${suite ? `?suite=${encodeURIComponent(suite)}` : ""}`} className="font-semibold text-brand-700">Connectez-vous</Link>
      </p>
    </div>
  );
}
