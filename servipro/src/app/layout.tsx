import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${APP_NAME} — ${APP_TAGLINE}`, template: `%s · ${APP_NAME}` },
  description:
    "Ménage, jardinage, débroussaillage, bricolage, climatisation, garde d'enfants : trouvez un prestataire vérifié près de chez vous en Guyane. Paiement sécurisé, versé seulement quand vous validez.",
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f2f4f5", // couleur de l'en-tête, pour que la barre d'état se fonde dedans
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // le clavier Android réduit la page au lieu de recouvrir les champs du bas
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Signale que JavaScript tourne : les apparitions au défilement ne masquent rien sans lui */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js=''" }} />
      </head>
      <body className="min-h-svh pb-[calc(4rem+env(safe-area-inset-bottom,0px))] font-sans antialiased md:pb-0">
        <Header />
        <main className="min-h-[60vh]">{children}</main>
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
