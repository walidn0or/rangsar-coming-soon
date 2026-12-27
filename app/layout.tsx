import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "The Awakening — Rangsar",
  description:
    "Something meaningful is becoming visible. Join Rangsar for a new beginning on 1 January 2027.",
  applicationName: "Rangsar",
  keywords: ["Rangsar", "The Awakening", "creative studio", "Kabul"],
  icons: {
    icon: [
      { url: "/rangsar-logo.svg", type: "image/svg+xml" },
      { url: "/rangsar-logo.svg", type: "image/svg+xml", sizes: "any" },
    ],
    shortcut: ["/rangsar-logo.svg"],
    apple: [{ url: "/rangsar-logo.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "The Awakening — Rangsar",
    description:
      "Something meaningful is becoming visible. Join Rangsar for a new beginning on 1 January 2027.",
    siteName: "Rangsar",
    type: "website",
    images: [{ url: "/rangsar-logo.svg", alt: "Rangsar abstract logo" }],
  },
  twitter: {
    card: "summary",
    title: "The Awakening — Rangsar",
    description:
      "Something meaningful is becoming visible. Join Rangsar for a new beginning on 1 January 2027.",
    images: ["/rangsar-logo.svg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
