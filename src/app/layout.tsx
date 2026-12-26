import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import Analytics from "@/components/Analytics";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "DreamLifeCheck — See Yourself Reach Your Goals",
  description:
    "Turn your goals and New Year’s resolutions into personal AI photos and videos.",
  keywords: "goal visualization, AI video, dream life, AI photo, New Year’s resolutions",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "DreamLifeCheck — See Yourself Reach Your Goals",
    description: "See your goals come to life in a personalized film.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="antialiased font-sans">
        <Analytics />
        {children}
      </body>
    </html>
  );
}
