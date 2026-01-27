import type { Metadata } from "next";
import { env } from "@/env";
import "./globals.css";

const description = "A minimal listening space for calm focus and slow rhythms.";

export const metadata: Metadata = {
  metadataBase: new URL(env.NOCTUA_SITE_URL),
  title: {
    default: "Noctua — Focus Room",
    template: "%s · Noctua",
  },
  description,
  applicationName: "Noctua",
  keywords: ["noctua", "focus", "ambient", "lofi", "relax"],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Noctua — Focus Room",
    description,
    url: "/",
    siteName: "Noctua",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Noctua focus room",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Noctua — Focus Room",
    description,
    images: ["/og.png"],
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className="dark" lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
