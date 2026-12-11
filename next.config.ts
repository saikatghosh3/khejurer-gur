import type { NextConfig } from "next";
const nextConfig: NextConfig = { images: { remotePatterns: [{ protocol: "https", hostname: "cdn.shopdeskbd.com" }] } };
export default nextConfig;
