import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // The Workers deployment avoids paid image-service bindings; catalog images are already optimized.
    unoptimized: process.env.CF_WORKERS_BUILD === "true",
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
