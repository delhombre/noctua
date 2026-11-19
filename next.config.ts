import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "usercontent.jamendo.com",
        protocol: "https",
      },
    ],
  },
  // The Workers build (vite.config.ts) sets NOCTUA_RUNTIME and has no standalone output.
  ...(process.env.NOCTUA_RUNTIME === "workers" ? {} : { output: "standalone" as const }),
  reactCompiler: true,
};

export default nextConfig;
