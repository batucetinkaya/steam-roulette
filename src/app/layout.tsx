import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Steam Roulette - Random Steam Game Picker",
    template: "%s | Steam Roulette",
  },

  description:
    "Can't decide what to play? Connect your Steam library, filter your games and spin the roulette to randomly pick your next game for free.",

  applicationName: "Steam Roulette",

  authors: [
    {
      name: "Batu Çetinkaya",
      url: "https://github.com/batucetinkaya",
    },
  ],

  creator: "Batu Çetinkaya",

  openGraph: {
    title: "Steam Roulette - Random Steam Game Picker",

    description:
      "Stop scrolling. Start playing. Let Steam Roulette pick your next game.",

    siteName: "Steam Roulette",

    type: "website",

    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",

    title: "Steam Roulette",

    description:
      "Connect your Steam library and discover what to play next.",
  },

  robots: {
    index: true,
    follow: true,
  },

  category: "gaming",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}<Footer /></body>
    </html>
  );
}
