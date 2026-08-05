import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Temporary security mitigation: serve uploaded images as-is until Next.js
  // supports a non-vulnerable Sharp release within its declared dependency range.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
