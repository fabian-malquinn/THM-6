import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Seed images come from picsum.photos (demo only).
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }],
  },
};

export default nextConfig;
