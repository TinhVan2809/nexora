import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const configuredApiBaseUrl =
      process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
    const apiBaseUrl = configuredApiBaseUrl
      ? (/^https?:\/\//i.test(configuredApiBaseUrl)
          ? configuredApiBaseUrl
          : `https://${configuredApiBaseUrl}`).replace(/\/+$/, "")
      : "";
    if (
      process.env.VERCEL === "1" &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(apiBaseUrl)
    ) {
      throw new Error(
        "Set API_BASE_URL or NEXT_PUBLIC_API_BASE_URL to the deployed backend origin; localhost is unavailable on Vercel.",
      );
    }
    if (!apiBaseUrl) {
      if (process.env.VERCEL === "1") {
        throw new Error(
          "Set API_BASE_URL or NEXT_PUBLIC_API_BASE_URL to the deployed backend origin in Vercel.",
        );
      }
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${apiBaseUrl}/api/:path*`,
      },
      {
        source: "/socket.io/:path*",
        destination: `${apiBaseUrl}/socket.io/:path*`,
      },
    ];
  },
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
  images: {
    unoptimized: true, // Bỏ qua toàn bộ image optimization
  },
};

export default nextConfig;
