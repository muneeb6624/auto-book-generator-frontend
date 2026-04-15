import type { Metadata } from "next";
import { Newsreader, Source_Sans_3 } from "next/font/google";
import { AppHeader } from "@/components/AppHeader";
import "./globals.css";

const display = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Book Studio — Editorial workspace",
  description: "Human-in-the-loop book generation: outline, chapters, compile.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-[var(--background)] font-sans text-[var(--foreground)]">
        <AppHeader />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
