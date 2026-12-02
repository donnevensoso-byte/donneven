import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // le dépôt contient une autre application à la racine : on fixe la racine de ce projet
  turbopack: { root: __dirname },
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
};

export default nextConfig;
