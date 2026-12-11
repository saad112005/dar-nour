import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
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
  // Proxy : le navigateur appelle /api/* sur le front, Next.js transmet au back Express.
  // "fallback" passe après les routes du front : /api/auth/* reste géré par Auth.js.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }],
    };
  },
};

export default nextConfig;
