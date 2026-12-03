import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/forms/LoginForm";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ suite?: string }> }) {
  const { suite } = await searchParams;
  if (await getCurrentUser()) redirect(suite?.startsWith("/") ? suite : "/");
  return (
    <div className="container-app max-w-md py-12">
      <h1 className="heading text-3xl">Connexion</h1>
      <p className="mt-1 text-graphite">Connectez-vous pour publier une demande ou gérer vos missions.</p>
      <div className="card mt-6 p-6">
        <LoginForm suite={suite} />
      </div>
      <p className="mt-4 text-center text-sm text-graphite">
        Pas encore de compte ?{" "}
        <Link href={`/inscription${suite ? `?suite=${encodeURIComponent(suite)}` : ""}`} className="font-semibold text-vert-texte">Inscrivez-vous</Link>
      </p>
      <p className="mt-6 rounded-xl bg-voile p-4 text-xs text-carbon">
        Démo : <strong>client@servipro.test</strong>, <strong>prestataire@servipro.test</strong> ou <strong>admin@servipro.test</strong> — mot de passe <strong>servipro2026</strong>
      </p>
    </div>
  );
}
