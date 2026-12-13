import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopdeskbd.com" },
      { protocol: "https", hostname: "**" },
    ],
  },
  serverExternalPackages: ["mongodb"],
};

export default nextConfig;
