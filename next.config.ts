import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  output: "standalone",
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
};
export default nextConfig;
