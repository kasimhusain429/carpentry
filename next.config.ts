import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Placeholder photography is served (and resized) by the Unsplash CDN.
    loader: "custom",
    loaderFile: "./lib/unsplash-loader.ts",
    qualities: [60, 75, 85],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  turbopack: {
    // The home directory holds an unrelated lockfile; pin the root to this app.
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
