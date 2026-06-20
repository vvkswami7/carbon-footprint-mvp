import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FootprintProvider } from "@/context/FootprintContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carbon Footprint Awareness Platform",
  description: "Track, understand, and reduce your weekly carbon footprint."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-50 focus:block focus:bg-carbon-leaf focus:text-white focus:px-4 focus:py-2 focus:font-semibold"
        >
          Skip to main content
        </a>
        <FootprintProvider>
          <main id="main-content">
            {children}
          </main>
        </FootprintProvider>
      </body>
    </html>
  );
}
