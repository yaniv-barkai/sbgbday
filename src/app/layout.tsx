import type { Metadata } from "next";
import { DM_Sans, Outfit, Great_Vibes } from "next/font/google";
import { INVITE_IMAGE, PARTY } from "@/lib/party";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const greatVibes = Great_Vibes({
  variable: "--font-script",
  weight: "400",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${PARTY.title} — You’re invited`,
  description: `${PARTY.tagline}. RSVP for ${PARTY.name}’s birthday celebration.`,
  openGraph: {
    title: `${PARTY.headline} — ${PARTY.title}`,
    description: `${PARTY.date} · ${PARTY.time} · ${PARTY.location}`,
    images: [
      {
        url: INVITE_IMAGE,
        width: 723,
        height: 1024,
        alt: "Shir Ben Galim 30th birthday invitation",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PARTY.headline} — ${PARTY.title}`,
    description: PARTY.tagline,
    images: [INVITE_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${outfit.variable} ${greatVibes.variable} h-full`}
    >
      <body className="min-h-full antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
