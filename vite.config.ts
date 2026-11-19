import { cloudflare } from "@cloudflare/vite-plugin";
import vinext from "vinext";
import { defineConfig } from "vite";

// next.config.ts keeps `output: "standalone"` for the Docker image. The Workers
// build has no use for it and vinext fails on it, so tell next.config.ts first.
process.env.NOCTUA_RUNTIME = "workers";

export default defineConfig({
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: {
        childEnvironments: ["ssr"],
        name: "rsc",
      },
    }),
  ],
});
