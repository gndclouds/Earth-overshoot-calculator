import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Earth Overshoot Calculator",
  description:
    "Enter your birthday and see how far Earth Overshoot Day has moved in your lifetime, told in pixelated Earths.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
