import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Noctua — Focus Room",
  description: "A minimal listening space for calm focus and slow rhythms.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className="dark" lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
