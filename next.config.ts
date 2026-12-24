import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    qualities: [25, 50, 75, 100],
  },
  outputFileTracingRoot: "/Users/saurabhkumar/Desktop/ecommerce-web",
  experimental: {
    webpackBuildWorker: false,
  },
};

export default nextConfig;
