import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // @ts-ignore - experimental config from Next.js 15 CLI error msg
  allowedDevOrigins: ["192.168.64.1", "localhost"],
};

export default nextConfig;
