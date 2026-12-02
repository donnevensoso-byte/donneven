import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Koudmen — Services à domicile en Guyane",
    short_name: "Koudmen",
    description: "Ménage, jardinage, bricolage, garde d'enfants… des prestataires vérifiés près de chez vous en Guyane.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfaf5",
    theme_color: "#157f47",
    lang: "fr",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
