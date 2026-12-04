import type { NextConfig } from "next";

const djangoOrigin = (
  process.env.DJANGO_API_ORIGIN ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*/",
        destination: `${djangoOrigin}/api/v1/:path*/`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${djangoOrigin}/api/v1/:path*`,
      },
      {
        source: "/media/:path*",
        destination: `${djangoOrigin}/media/:path*`,
      },
    ];
  },
};

export default nextConfig;
