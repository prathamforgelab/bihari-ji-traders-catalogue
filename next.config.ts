import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.buyhawkins.in",
      },
      {
        protocol: "https",
        hostname: "www.hawkinscookers.com",
      },
    ],
  },
  serverExternalPackages: ["pg", "@neondatabase/serverless", "sharp"],
};

export default nextConfig;
