import Link from "next/link";
import { Bell, MessageCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { unreadCounts } from "@/lib/queries";
import { logout } from "@/app/actions/auth";
import { Logo } from "./Logo";
import { Avatar } from "./Avatar";

export async function Header() {
  const user = await getCurrentUser();
  const counts = user ? await unreadCounts(user.id) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-brume bg-papier/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur">
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm font-medium md:flex">
          <Link href="/demande/nouvelle" className="btn-ghost">Publier une demande</Link>
          <Link href="/prestataires" className="btn-ghost">Prestataires</Link>
          {user?.isProvider ? (
            <Link href="/missions" className="btn-ghost">Missions</Link>
          ) : (
            <Link href="/devenir-prestataire" className="btn-ghost">Devenir prestataire</Link>
          )}
          <Link href="/pass-serenite" className="btn-ghost">Pass Sérénité</Link>
        </nav>
        {user ? (
          <div className="flex items-center gap-1">
            <Link href="/messages" className="relative hidden rounded-full p-2 text-graphite hover:bg-voile md:inline-flex" aria-label="Messages">
              <MessageCircle className="h-5 w-5" />
              {counts!.messages > 0 && <Badge n={counts!.messages} />}
            </Link>
            <Link href="/compte/notifications" className="relative rounded-full p-2 text-graphite hover:bg-voile" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {counts!.notifications > 0 && <Badge n={counts!.notifications} />}
            </Link>
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full p-1 hover:bg-voile">
                <Avatar user={user} size={34} />
              </summary>
              <div className="card menu-deroulant absolute right-0 mt-2 w-64 p-2 text-sm shadow-[var(--shadow-scene)]">
                <p className="px-3 py-2 font-semibold">Bonjour, {user.firstName}</p>
                <MenuLink href="/compte">Mon compte</MenuLink>
                <MenuLink href="/compte/demandes">Mes demandes et réservations</MenuLink>
                <MenuLink href="/compte/favoris">Mes prestataires favoris</MenuLink>
                <MenuLink href="/messages">Messages</MenuLink>
                <div className="my-1 border-t border-brume" />
                {user.isProvider ? (
                  <>
                    <MenuLink href="/missions">Espace prestataire</MenuLink>
                    <MenuLink href="/compte/prestataire">Mes services et tarifs</MenuLink>
                  </>
                ) : (
                  <MenuLink href="/compte/prestataire">Proposer mes services</MenuLink>
                )}
                {user.role === "ADMIN" && <MenuLink href="/admin">Administration</MenuLink>}
                <form action={logout}>
                  <button className="w-full rounded-lg px-3 py-2 text-left text-alerte-600 hover:bg-alerte-50">Se déconnecter</button>
                </form>
              </div>
            </details>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/connexion" className="btn-ghost hidden sm:inline-flex">Connexion</Link>
            <Link href="/inscription" className="btn-primary">S&apos;inscrire</Link>
          </div>
        )}
      </div>
    </header>
  );
}

function MenuLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="block rounded-lg px-3 py-2 hover:bg-voile">
      {children}
    </Link>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-vert px-1 text-[10px] font-bold text-carbon">
      {n > 9 ? "9+" : n}
    </span>
  );
}
