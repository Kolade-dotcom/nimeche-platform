import { FeedbackWidget } from "@/components/feedback-widget";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const sora = localFont({ src: "./fonts/sora-latin.woff2", variable: "--font-sora", weight: "100 800", display: "swap" });
const inter = localFont({ src: "./fonts/inter-latin.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });

export const viewport: Viewport = { themeColor: "#103c31", viewportFit: "cover", interactiveWidget: "resizes-content" };

export const metadata: Metadata = {
  title: {
    default: "NiMechE-SF, Tech-U",
    template: "%s | NiMechE-SF, Tech-U",
  },
  description:
    "The NiMechE Student Forum at Abiola Ajimobi Technical University (AATU), also known as Tech-U, Ibadan. Events, certificates that verify, and a skill record you did not have to fill in.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: next-themes writes data-theme before paint,
    // which the server render cannot know about.
    <html lang="en" suppressHydrationWarning>
      <body className={`${sora.variable} ${inter.variable}`}>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Providers>
          {children}
          <FeedbackWidget />
          <Toaster position="top-center" />
        </Providers>
      </body>
    </html>
  );
}
