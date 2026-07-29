import type { Metadata } from "next";
import { env } from "@/env";
import "./globals.css";

const description = "A minimal listening space for calm focus and slow rhythms.";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  applicationName: "Noctua",
  description,
  icons: {
    apple: [{ sizes: "180x180", url: "/apple-touch-icon.png" }],
    icon: [
      { type: "image/svg+xml", url: "/favicon.svg" },
      { url: "/favicon.ico" },
      { sizes: "32x32", type: "image/png", url: "/favicon-32x32.png" },
      { sizes: "16x16", type: "image/png", url: "/favicon-16x16.png" },
    ],
  },
  keywords: ["noctua", "focus", "ambient", "lofi", "relax"],
  manifest: "/manifest.webmanifest",
  metadataBase: new URL(env.NOCTUA_SITE_URL),
  openGraph: {
    description,
    images: [
      {
        alt: "Noctua focus room",
        height: 630,
        url: "/og.png",
        width: 1200,
      },
    ],
    siteName: "Noctua",
    title: "Noctua: Focus Room",
    type: "website",
    url: "/",
  },
  title: {
    default: "Noctua: Focus Room",
    template: "%s · Noctua",
  },
  twitter: {
    card: "summary_large_image",
    description,
    images: ["/og.png"],
    title: "Noctua: Focus Room",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className="dark" lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
