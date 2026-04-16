import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { LayoutWrapper } from "@/components/layout/layout-wrapper";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "I'J Effect | Barber Shop & Friseur Wien",
    template: "%s | I'J Effect",
  },
  description:
    "Professionelle Barber- und Friseur-Services an zwei Standorten in Wien. Jetzt Termin buchen!",
  keywords: [
    "Barber Shop Wien",
    "Friseur Wien",
    "Herrenfriseur",
    "Damenfriseur",
    "Barber 1100 Wien",
    "Friseur 1020 Wien",
  ],
  openGraph: {
    title: "I'J Effect | Barber Shop & Friseur Wien",
    description:
      "Professionelle Barber- und Friseur-Services an zwei Standorten in Wien.",
    type: "website",
    locale: "de_AT",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className={`${playfair.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-background text-foreground font-body antialiased">
        <LayoutWrapper>{children}</LayoutWrapper>
      </body>
    </html>
  );
}
