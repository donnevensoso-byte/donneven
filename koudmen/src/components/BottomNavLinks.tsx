"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, ClipboardList, House, MessageCircle, User, Users } from "lucide-react";

/** Barre de navigation façon application mobile (masquée sur grand écran). */
export function BottomNavLinks({ isProvider }: { isProvider: boolean }) {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Accueil", Icon: House },
    { href: "/compte/demandes", label: "Demandes", Icon: ClipboardList },
    isProvider ? { href: "/missions", label: "Missions", Icon: Briefcase } : { href: "/prestataires", label: "Prestataires", Icon: Users },
    { href: "/messages", label: "Messages", Icon: MessageCircle },
    { href: "/compte", label: "Compte", Icon: User },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, Icon }) => {
          const active = href === "/" || href === "/compte" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? "text-brand-700" : "text-slate-500"}`}>
                <Icon className="h-6 w-6" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
