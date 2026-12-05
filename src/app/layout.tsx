import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SavedShortlistProvider } from "@/components/SavedShortlistContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
  "https://biharijitraders.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bihari Ji Traders | Hawkins Cookers & Cookware Catalogue — Kanpur Nagar",
    template: "%s | Bihari Ji Traders",
  },
  description:
    "Explore the official Hawkins, Futura, Miss Mary, and Quik product catalogue at Bihari Ji Traders (69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh). Browse pressure cookers, cookware, kitchen electricals, gas stoves, glassware, and genuine replacement parts with verified specifications and official MRP.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Bihari Ji Traders — Hawkins Catalogue",
  },
  robots: {
    index: true,
    follow: true,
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
      className={`${inter.variable} ${jakarta.variable} ${mono.variable}`}
    >
      <body className="min-h-screen bg-[#FCFBF9] text-stone-900 antialiased">
        <SavedShortlistProvider>{children}</SavedShortlistProvider>
      </body>
    </html>
  );
}
