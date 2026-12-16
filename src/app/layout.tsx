import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BotpressWidget } from "@/components/chat/BotpressWidget";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: "500",
  variable: "--font-bricolage",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Savić Studio",
    template: "%s | Savić Studio",
  },
  description:
    "Frizerski salon Savić Studio u Starim Banovcima. Precizno šišanje, fade, oblikovanje brade i profesionalni preparati za negu kose i brade.",
  keywords: [
    "Savić Studio",
    "frizerski salon Stari Banovci",
    "muški frizer Stari Banovci",
    "fade šišanje",
    "sređivanje brade",
    "preparati za kosu i bradu",
  ],
  authors: [{ name: "Strahinja Savić" }],
  openGraph: {
    type: "website",
    locale: "sr_RS",
    siteName: "Savić Studio",
    title: "Savić Studio | Frizerski salon — Stari Banovci",
    description:
      "Moderan pristup muškom šišanju, oblikovanju brade i profesionalnoj nezi kose u Starim Banovcima.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sr" className={`${bricolage.variable} ${geist.variable}`}>
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <BotpressWidget />
      </body>
    </html>
  );
}
