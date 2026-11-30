import type { Metadata, Viewport } from "next";
import { Bodoni_Moda } from "next/font/google";
import { brand } from "@/lib/content";
import "./globals.css";

// Display + text serif. The optical-size axis lets one family cover both the
// hairline 12.5vw display cut and the smaller editorial sizes.
const serif = Bodoni_Moda({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${brand.name} — Bespoke Joinery & Furniture`,
  description:
    "Kitchens, wardrobes, doors, staircases and furniture, drawn and made to measure for the room they live in.",
};

export const viewport: Viewport = {
  themeColor: "#17120e",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={serif.variable} data-scroll-behavior="smooth">
      <head>
        {/* Switzer (Indian Type Foundry, free licence) for small sans labels. */}
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=switzer@400,500&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
