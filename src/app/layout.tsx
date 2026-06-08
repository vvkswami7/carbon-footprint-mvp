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
        <FootprintProvider>{children}</FootprintProvider>
      </body>
    </html>
  );
}
