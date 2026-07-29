import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // TypeScript 7 is the native compiler and ships no JavaScript compiler API,
    // which is what `next build` loads by default. This makes it shell out to
    // the project-local `tsc` instead. Without it the build exits with
    // "TypeScript 7.0.2 does not provide the compiler API required by Next.js".
    // See next.js docs/01-app/03-api-reference/05-config/01-next-config-js/useTypeScriptCli.mdx.
    useTypeScriptCli: true,
  },
  images: {
    remotePatterns: [
      {
        hostname: "usercontent.jamendo.com",
        protocol: "https",
      },
    ],
  },
  output: "standalone",
  reactCompiler: true,
};

export default nextConfig;
