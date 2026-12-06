import type { Metadata } from "next";
import { Inter, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/app/components/Navbar";
import Footer from "./components/Footer";
import LayoutChrome from "@/app/components/LayoutChrome";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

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
    default: "Al-Khwarizmi.",
    template: "%s | Al-Khwarizmi Institute of Mathematics",
  },
  description:
    "An educational initiative dedicated to conceptual mathematics education, critical thinking, mathematical reasoning, and intellectual development.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900 font-[family-name:var(--font-inter)]">
        <LayoutChrome>
          <Navbar />
        </LayoutChrome>
        <main className="flex-1">{children}</main>
        <LayoutChrome>
          <Footer />
        </LayoutChrome>
      </body>
    </html>
  );
}