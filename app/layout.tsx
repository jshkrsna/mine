import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond } from "next/font/google";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/data/site";
import DragonflyBackground from "../components/DragonflyBackground";
import "lenis/dist/lenis.css";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

// Helvetica stand-in: TeX Gyre Heros (GUST Font License, free to self-host;
// see app/fonts/GUST-FONT-LICENSE.txt). Self-hosting makes every OS render the
// same glyphs instead of whatever "Helvetica" happens to be installed. Heros has
// no Medium, so the Regular cut covers weights up to 599 (no faux-bold).
const heros = localFont({
  src: [
    { path: "./fonts/texgyreheros-regular.woff", weight: "100 599", style: "normal" },
    { path: "./fonts/texgyreheros-italic.woff", weight: "100 599", style: "italic" },
    { path: "./fonts/texgyreheros-bold.woff", weight: "600 900", style: "normal" },
  ],
  variable: "--font-heros",
  display: "swap",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} — Portfolio`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heros.variable} ${cormorant.variable}`}>
      <body>
        <DragonflyBackground />
        <SmoothScroll>
          <Header />
          <main>{children}</main>
        </SmoothScroll>
      </body>
    </html>
  );
}
