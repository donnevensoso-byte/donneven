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
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-filet bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, Icon }) => {
          const active = href === "/" || href === "/compte" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} className={`flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors duration-150 ${active ? "text-encre" : "text-gris"}`}>
                {/* état actif : pastille toile derrière l'icône, comme le rail de navigation du guide */}
                <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors duration-200 ${active ? "bg-toile" : ""}`}>
                  <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.7} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
