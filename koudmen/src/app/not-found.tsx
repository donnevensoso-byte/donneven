import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-app py-20 text-center">
      <p className="text-6xl font-semibold text-brand-600">404</p>
      <h1 className="heading mt-4 text-3xl">Page introuvable</h1>
      <p className="mt-2 text-slate-600">La page demandée n&apos;existe pas ou a été déplacée.</p>
      <Link href="/" className="btn-primary mt-6">Retour à l&apos;accueil</Link>
    </div>
  );
}
