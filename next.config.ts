import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Our own request logs carry no private data; Next's dev request log
  // includes the full URL (query strings and all).
  logging: { incomingRequests: false },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
