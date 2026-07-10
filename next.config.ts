import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // El lint se ejecuta como paso separado (`npm run lint`), también en CI.
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      // Avatares de Google OAuth
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
