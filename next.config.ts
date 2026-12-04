import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.DECOREX_BUILD_DIR || ".next",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
