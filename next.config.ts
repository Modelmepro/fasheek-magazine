import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: ["127.0.0.1"],
  devIndicators: false,
  async redirects() {
    return [
      { source: "/subscribe", destination: "/", permanent: false },
      { source: "/models", destination: "/", permanent: false },
      { source: "/models/:path*", destination: "/", permanent: false },
      { source: "/archive", destination: "/", permanent: false },
      { source: "/archive/:path*", destination: "/", permanent: false },
    ]
  },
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
