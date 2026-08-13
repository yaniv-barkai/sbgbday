import type { Metadata } from "next";
import { IBM_Plex_Mono, Great_Vibes, Press_Start_2P } from "next/font/google";
import { INVITE_IMAGE, PARTY } from "@/lib/party";
import "./globals.css";

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

const greatVibes = Great_Vibes({
  variable: "--font-script",
  weight: "400",
  subsets: ["latin"],
});

const pressStart = Press_Start_2P({
  variable: "--font-pixel",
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
  title: `${PARTY.name} — ${PARTY.title}`,
  description: `${PARTY.tagline}. ${PARTY.date} · ${PARTY.time} · ${PARTY.location}`,
  openGraph: {
    title: `${PARTY.name} presents ${PARTY.title}`,
    description: `${PARTY.tagline} · ${PARTY.date} · ${PARTY.time} · ${PARTY.location}`,
    images: [
      {
        url: INVITE_IMAGE,
        width: 1470,
        height: 2048,
        alt: `${PARTY.name} — ${PARTY.title}`,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PARTY.name} presents ${PARTY.title}`,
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
      className={`${plexMono.variable} ${greatVibes.variable} ${pressStart.variable} h-full`}
    >
      <body className="min-h-full antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
