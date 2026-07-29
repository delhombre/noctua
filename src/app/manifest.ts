import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: "#0b0c10",
    description: "A minimal listening space for calm focus and slow rhythms.",
    display: "standalone",
    icons: [
      {
        sizes: "180x180",
        src: "/apple-touch-icon.png",
        type: "image/png",
      },
      {
        sizes: "32x32",
        src: "/favicon-32x32.png",
        type: "image/png",
      },
      {
        sizes: "16x16",
        src: "/favicon-16x16.png",
        type: "image/png",
      },
    ],
    name: "Noctua",
    scope: "/",
    short_name: "Noctua",
    start_url: "/",
    theme_color: "#0b0c10",
  };
}
